# RailTrack — Provider Capability Matrix

| Feature | Railway Engine | RailCore | RailRadar | Default Priority |
| --- | --- | --- | --- | --- |
| `live_train_status` | Supported | Supported | Supported | Railway Engine → RailRadar → RailCore |
| `train_search` | Supported | Supported | Supported | Railway Engine → RailRadar → RailCore |
| `train_schedule` | Supported | Supported | Supported | Railway Engine → RailCore → RailRadar |
| `train_route` | Supported | Supported | Supported | Railway Engine → RailCore → RailRadar |
| `station_search` | **Unavailable** (`404` on live check) | Supported | Supported | Railway Engine → RailRadar → RailCore |
| `live_station_board` | Supported | Supported | Supported | Railway Engine → RailCore → RailRadar |
| `pnr_status` | Supported | **Unavailable** (In Dev) | Supported | Railway Engine → RailRadar → RailCore |
| `seat_availability` | **UNKNOWN** (Not Documented) | Supported | Supported | RailRadar → RailCore → Railway Engine |
| `fare` | Supported | Supported | Supported | Railway Engine → RailCore → RailRadar |
| `coach_position` | Supported | Supported | Supported | Railway Engine → RailCore → RailRadar |
| `platform_information` | Supported | **UNKNOWN** | **UNKNOWN** | Railway Engine → RailRadar → RailCore |

> Any capability marked **UNKNOWN** or **Unavailable** has `supported: false` in its adapter so the Provider Selector skips it automatically without making invalid API calls.
