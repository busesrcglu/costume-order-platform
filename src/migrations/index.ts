import * as migration_20261209_193507_ilk from './20261209_193507_ilk';
import * as migration_20261209_195821_yasal_metinleri_kaldir from './20261209_195821_yasal_metinleri_kaldir';

export const migrations = [
  {
    up: migration_20261209_193507_ilk.up,
    down: migration_20261209_193507_ilk.down,
    name: '20261209_193507_ilk',
  },
  {
    up: migration_20261209_195821_yasal_metinleri_kaldir.up,
    down: migration_20261209_195821_yasal_metinleri_kaldir.down,
    name: '20261209_195821_yasal_metinleri_kaldir'
  },
];
