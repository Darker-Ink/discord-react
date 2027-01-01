import { useManaContext } from '../ManaContext';
import { StatusTypes, type StatusOptions, type StatusType } from './statusUtils';

/** Names a status, like "Do Not Disturb". Null for one that isn't known. */
export const useStatusName = () => {
  const { i18n } = useManaContext();

  return (status: StatusType, { isMobile = false, isVR = false }: StatusOptions = {}) => {
    switch (status) {
      case StatusTypes.ONLINE:
        if (isVR) {
          return i18n.STATUS_ONLINE_VR;
        }

        return isMobile ? i18n.STATUS_ONLINE_MOBILE : i18n.STATUS_ONLINE;
      case StatusTypes.OFFLINE:
        return i18n.STATUS_OFFLINE;
      case StatusTypes.IDLE:
        return i18n.STATUS_IDLE;
      case StatusTypes.DND:
        return i18n.STATUS_DND;
      case StatusTypes.INVISIBLE:
        return i18n.STATUS_INVISIBLE;
      case StatusTypes.STREAMING:
        return i18n.STATUS_STREAMING;
      default:
        return null;
    }
  };
};
