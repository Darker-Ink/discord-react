import { AgeGatedFeature, AgeStatus } from '@core/constants';
import type { AccountState } from '@core/stores/account';
import type { User } from '@core/types';

const ADULT: (number | undefined)[] = [AgeStatus.ConfirmedAdult, AgeStatus.InferredAdult];
const TEEN: (number | undefined)[] = [AgeStatus.ConfirmedTeen, AgeStatus.InferredTeen];

export const isKnownAdult = (user: User | null) => ADULT.includes(user?.age_verification_status);

/** With an age check they can show that it's wrong. */
export const isKnownTeen = (user: User | null) => TEEN.includes(user?.age_verification_status);

/** Whether Discord put the user in an age group, teen or adult. Servers without age checks don't say anything. */
export const hasAgeGroup = (user: User | null) => user?.age_verification_status !== AgeStatus.Unconfirmed;

/** Whether the law where the user is asks for an age check before this. `feature` is one of `AgeGatedFeature`. */
export const isAgeGated = ({ ageGatedFeatures }: AccountState, feature: number) => (ageGatedFeatures & feature) !== 0;

/** The same, for someone who isn't known to be an adult. Then it needs an age check, see `ageChecks`. */
export const isBlockedByAge = (account: AccountState, user: User | null, feature: number) => {
  return isAgeGated(account, feature) && !isKnownAdult(user);
};

/** Whether a setting the user never changed is what teens get. `setting` is one of `TeenDefault`. */
export const hasTeenDefault = ({ teenDefaults }: AccountState, setting: number) => (teenDefaults & setting) !== 0;

/**
 * What's in front of an age-restricted channel: a question whether the user wants to go on, an age check, or nothing
 * they can do because they're too young. Null when they can see it. `hasAgreed` is for the server.
 */
export type SpaceGate = 'question' | 'ageCheck' | 'underage' | null;

export const getSpaceGate = (account: AccountState, user: User | null, hasAgreed: boolean): SpaceGate => {
  if (isBlockedByAge(account, user, AgeGatedFeature.NsfwSpaces)) {
    return 'ageCheck';
  }

  if (user?.nsfw_allowed === false) {
    return 'underage';
  }

  return hasAgreed ? null : 'question';
};
