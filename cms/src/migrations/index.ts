import * as migration_20261216_182640_initial from './20261216_182640_initial';
import * as migration_20261216_210627_blob_storage_fields from './20261216_210627_blob_storage_fields';
import * as migration_20261230_140153_redesign from './20261230_140153_redesign';

export const migrations = [
  {
    up: migration_20261216_182640_initial.up,
    down: migration_20261216_182640_initial.down,
    name: '20261216_182640_initial',
  },
  {
    up: migration_20261216_210627_blob_storage_fields.up,
    down: migration_20261216_210627_blob_storage_fields.down,
    name: '20261216_210627_blob_storage_fields',
  },
  {
    up: migration_20261230_140153_redesign.up,
    down: migration_20261230_140153_redesign.down,
    name: '20261230_140153_redesign'
  },
];
