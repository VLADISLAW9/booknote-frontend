import { READING_STATUSES } from '../../../(constants)';

export const READING_STATUS_FILTERS = [
  { label: 'Все', value: '' },
  ...READING_STATUSES.map((value) => ({
    label: value === 'Не прочитано' ? 'В планах' : value,
    value
  }))
];
