import { cleanEndpoints, findServer, type Endpoints, type Server, type ServerProblem } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { useState } from 'react';
import { FormError, useFormSubmit } from '@/features/modals';
import { switchServer } from '@/shared/lib/server/switchServer';

const PROBLEMS: Record<ServerProblem, PlainMessage> = {
  address: t.SERVER_PROBLEM_ADDRESS,
  unreachable: t.SERVER_PROBLEM_UNREACHABLE,
  'not-a-server': t.SERVER_PROBLEM_NOT_A_SERVER,
};

const NO_ENDPOINTS: Endpoints = { api: '', gateway: '', cdn: '', mediaProxy: '', remoteAuth: '' };

const fail = (field: string, message: PlainMessage): never => {
  throw new FormError(intl.string(message), { [field]: intl.string(message) });
};

/** First it asks the address, and once the user has seen what was found, it switches. */
export const useServerForm = () => {
  const [address, setAddress] = useState('');
  const [found, setFound] = useState<Server | null>(null);
  const [isByHand, setIsByHand] = useState(false);
  const [endpoints, setEndpoints] = useState(NO_ENDPOINTS);

  const switchByHand = async () => {
    const cleaned = cleanEndpoints(endpoints);

    if (!cleaned) {
      return fail('endpoints', t.SERVER_PROBLEM_ENDPOINTS);
    }

    await switchServer({ name: new URL(cleaned.api).host, endpoints: cleaned });
  };

  const check = async () => {
    const result = await findServer(address);

    if ('problem' in result) {
      return fail('address', PROBLEMS[result.problem]);
    }

    setFound(result.server);
  };

  const form = useFormSubmit(() => (isByHand ? switchByHand() : found ? switchServer(found) : check()), undefined, [
    'address',
    'endpoints',
  ]);

  return {
    form,
    address,
    found,
    isByHand,
    endpoints,
    canSubmit: isByHand ? Boolean(endpoints.api && endpoints.gateway && endpoints.cdn) : address.trim() !== '',

    setAddress: (value: string) => {
      setAddress(value);
      setFound(null);
      form.clearErrors();
    },

    setEndpoint: (name: keyof Endpoints, value: string) => {
      setEndpoints((current) => ({ ...current, [name]: value }));
      form.clearErrors();
    },

    /** Starts with what was found, for changing only one of them. */
    toggleByHand: () => {
      setEndpoints(found?.endpoints ?? endpoints);
      setIsByHand(!isByHand);
      form.clearErrors();
    },
  };
};
