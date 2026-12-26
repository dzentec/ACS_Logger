# PSULogger (`Model PL-NET-1.0`) — Спецификация мобильного Flutter UI и интерактивного Web-мокапа

**Версия:** 1.0 · **Целевая платформа:** Flutter (Mobile / Web Mockup `390×844`)  
**Аппаратная база:** `ESP32-S3` + `W5500` (10/100 LAN) + `Wi-Fi` + `2 MB LittleFS` + `11` клемм (`5.0 mm` TB) + `USB-C BACKUP / PWR`  
**Связанные документы:** [PSULogger_UI_Settings_Spec.md](PSULogger_UI_Settings_Spec.md) · [PSULogger_Port_Spec_v1.md](PSULogger_Port_Spec_v1.md) · [SAAS_GROW.md](SAAS_GROW.md)

---

## 1. Flutter Design System & Web-Mockup Shell

### 1.1. Оболочка Web-мокапа (`WebMockupShell`)
Для демонстрации мобильного приложения в браузере корневой виджет оборачивает приложение в центрированный контейнер телефона с фиксированным viewport:
- **Viewport:** `390 × 844 px` (iPhone 14/15 логическое разрешение), скругление рамки `36 px`, `1 px` граница `#1D2735`, опциональная верхняя панель web-оболочки (снаружи рамки) для переключения сценариев демо-данных (`Normal`, `FACP Trip`, `Last-Gasp Site Dark`, `Local Open $0` vs `Cloud Pro`).
- **Safe Areas:** Верхний `MediaQuery.padding.top = 44 px` (статус-бар с временем, Wi-Fi/mTLS индикатором), нижний `MediaQuery.padding.bottom = 24 px` (под `NavigationBar`).
- **Touch Targets:** Минимум `48 × 48 px` для всех интерактивных элементов (требование полевой работы монтажника в перчатках).

### 1.2. Dark-Mode Industrial Palette (`ThemeData`)
Индустриальная тёмная тема с высоким контрастом для работы в слабоосвещённых серверных и электрощитовых, без «AI-градиентов» и лишних теней:

| Токен дизайна | Hex | Flutter `ColorScheme` / Применение |
| :--- | :--- | :--- |
| `bgCanvas` | `#0B0F14` | `Scaffold.backgroundColor` — основной фон экрана |
| `bgSurface` | `#121821` | `Card.color`, `NavigationBar.backgroundColor`, поля ввода |
| `bgElevated` | `#17202C` | Активные плашки, заголовки аккордеонов, `BottomSheet` |
| `borderSubtle` | `#1D2735` | `1 px` контур всех карточек, разделителей, таблиц |
| `textPrimary` | `#F1F5F9` | Основные значения, заголовки (`contrast >= 13:1`) |
| `textSecondary` | `#94A3B8` | Подписи, единицы измерения, вторичные метки |
| `textMuted` | `#64748B` | Неактивные подсказки, метки времени |
| `statusOk` | `#10B981` | Норма, `Online`, `Float OK`, `Synced` |
| `statusWarn` | `#F59E0B` | Предупреждение, `Sag`, `High Temp`, `Maintenance` |
| `statusCrit` | `#EF4444` | Авария, `AC Fail`, `FACP Trip`, `Last-Gasp`, `Tamper` |
| `statusInfo` | `#06B6D4` | `mTLS` туннель, `OTA`, `Cloud Sync` |

### 1.3. Цветовое кодирование физических клемм (`PL-NET-1.0` Terminal Accents)
Цвета в интерфейсе **строго повторяют цвет физических съёмных клеммников** на корпусе `PL-NET-1.0`. В карточках и аккордеонах применяется левая акцентная полоса `4 px` и бейдж клеммы, **всегда в паре с текстовой меткой и иконкой** (доступность WCAG 2.1 AA):

| Порт на корпусе | Клеммы | Hex | Цвет в UI |
| :--- | :--- | :--- | :--- |
| `PWR IN` | `VDC`, `GND` (2-pin, Top) | `#F97316` | **Orange** |
| `BAT MON` | `B+`, `GND` (2-pin, Top) | `#10B981` | **Green** |
| `LOCK SENSE` | `LOCK+`, `LOCK-` (2-pin, Top) | `#EAB308` | **Yellow** |
| `AC MON CT` | `CT+`, `CT-` (2-pin, Top) | `#3B82F6` | **Blue** |
| `RELAY IN` | `AC`, `BAT`, `COM` (3-pin, Bottom) | `#94A3B8` | **Slate / Black TB** |
| `TEMP & TAMPER` | Onboard / External NTC + Switch | `#A855F7` | **Purple** |

### 1.4. Типографика и сетка отступов
- **UI-шрифт:** `Inter` (`GoogleFonts.inter()`):
  - `headlineMedium`: `20 px`, `FontWeight.w600` (заголовок экрана)
  - `titleMedium`: `15 px`, `FontWeight.w600` (заголовок карточки / секции)
  - `bodyMedium`: `13 px`, `FontWeight.w400` (основной текст, описания)
  - `labelSmall`: `11 px`, `FontWeight.w500`, `letterSpacing: 0.4` (бейджи клемм, статусы)
- **Телеметрия и числа:** `JetBrains Mono` (`GoogleFonts.jetBrainsMono()`) с обязательным `fontFeatures: [FontFeature.tabularFigures()]` — исключает «прыжки» ширины цифр при обновлении АЦП в реальном времени (`10 Hz` / `1 Hz`):
  - `displayTelemetry`: `24 px`, `FontWeight.w700` (главные цифры на карточках)
  - `monoCompact`: `12 px`, `FontWeight.w500` (ADC raw, MAC, IP, таймстампы)
- **Шкала отступов:** кратная `4 px` (`4, 8, 12, 16, 20, 24`). Стандартный отступ экрана `EdgeInsets.symmetric(horizontal: 16)`, `gap: 12 px` между карточками. Радиусы: `8 px` (чипы, поля), `12 px` (карточки), `16 px` (`ModalBottomSheet`).

### 1.5. Навигация (`go_router` + 5-tab `NavigationBar` + Modal Sheets)
Нижняя панель `NavigationBar` (высота `68 px`, `#121821`, верхняя граница `1 px #1D2735`) содержит 5 основных вкладок. Экраны 5, 6, 7 и 8 доступны через маршруты настроек/облака и прямые переходы с Дашборда и Флота:

```text
GoRouter (initialLocation: '/fleet')
├── /fleet                        → Screen 1: Fleet & QR Onboarding
│   └── [ModalBottomSheet]        → Add PSULogger (QR / Wi-Fi AP Provisioning)
├── /dashboard/:deviceId          → Screen 2: Dashboard & 1-Click Presets
│   └── [AlertDialog]             → Preset Confirmation / Mute Buzzer Ack
├── /calibration/:deviceId        → Screen 3: Thresholds & Inputs (Calibration)
├── /forensics/:deviceId          → Screen 4: Pre-Fault Black-Box & 10 Hz Forensics
└── /hub/:deviceId                → Settings & Cloud Hub (Segmented Sub-Nav)
    ├── /hub/:deviceId/alerts     → Screen 5: Alerts, Anti-Spam & Integrations
    ├── /hub/:deviceId/logging    → Screen 6: Logging & Ring Buffer (2 MB LittleFS)
    ├── /hub/:deviceId/system     → Screen 7: Network, Security & System
    └── /hub/:deviceId/cloud      → Screen 8: Cloud RMR & Compliance Reports (Mini-SaaS)
```

- **Вкладки `NavigationBar`:**
  1. `Fleet` (`Icons.dns_outlined` / `/fleet`)
  2. `Monitor` (`Icons.speed_outlined` / `/dashboard/:deviceId`)
  3. `Inputs` (`Icons.tune_outlined` / `/calibration/:deviceId`)
  4. `Black-Box` (`Icons.show_chart` / `/forensics/:deviceId`)
  5. `System` (`Icons.settings_outlined` / `/hub/:deviceId/alerts` с верхним `SegmentedButton` / `TabBar` для мгновенного переключения между `Alerts`, `Logging`, `Network`, `Cloud RMR`).

---

## 2. Детальная спецификация экранов (Screen-by-Screen)

---

### Screen 1 — `Fleet & QR Onboarding` (`/fleet`)

**Назначение:** Единый список шкафов СКУД/CCTV с мгновенной оценкой критических аварий (включая `Last-Gasp` при полном блэкауте) и подключением нового устройства за 30 секунд.

#### UI-секции и Flutter-виджеты
1. **Top AppBar (`SliverAppBar`):**
   - Заголовок: `PSULogger Fleet` + счётчик `4 Cabinets · 1 Critical`.
   - Действие справа: `FilledButton.icon` (`+ Add`) — открывает `ModalBottomSheet` онбординга.
2. **Last-Gasp Priority Banner (`MaterialBanner` / `Container`):**
   - Показывается сверху списка, если хотя бы у одного узла активен `USB-C Last-Gasp`.
   - Цвет фона: `#EF4444` с прозрачностью `0.12`, рамка `1 px #EF4444`.
   - Текст: `LAST-GASP ALERT · Lobby-East Maglock` · `AC Lost + Battery Dead — Site Dark (2m ago)`. Кнопка `Inspect` → переход на `/forensics/pl-east-03`.
3. **Filter Chips (`SingleChildScrollView` horizontal):**
   - `All (4)`, `Critical (1)`, `Warning (1)`, `Cloud (2)`, `Local $0 (2)`.
4. **Cabinet List (`ListView.separated` из `Card`):**
   - Каждая карточка содержит:
     - Имя шкафа + модель БП (`EAP-5D5Q`, `Altronix AL600ULACM`).
     - Бейдж тарифа: `Local Open $0` (серый `#334155`) или `Cloud Pro` / `Cloud Starter` (бирюзовый `#06B6D4`).
     - Статус-пилл (`OK`, `WARN`, `CRIT`, `MAINT 15m`, `LAST-GASP`).
     - Строка телеметрии (`JetBrains Mono`): `V_BUS`, `BAT`, `LOCK`, `CT`, `TEMP`.
     - Внизу карточки: способ связи (`mTLS Tunnel · 28 ms` или `LAN 10.20.4.118`) + `Uptime`.

#### Реалистичные данные мокапа
| Объект (`deviceId`) | Бейдж | Статус | Ключевая телеметрия (`JetBrains Mono`) | Связь |
| :--- | :--- | :--- | :--- | :--- |
| **`IDF-2A Main Access`** (`pl-idf2a-01`) | `Cloud Pro` | `OK` (`#10B981`) | `13.64V` · `BAT 13.58V` · `LOCK 24.18VAC` · `0.48A` · `34.6°C` | `mTLS · 28 ms` |
| **`Gate-North Strike`** (`pl-gate-02`) | `Local Open $0` | `WARN` (`#F59E0B`) | `11.72V` · `BAT 11.95V` · `LOCK 0.00V (Strike)` · `0.31A` · `46.2°C` | `LAN 10.20.4.119` |
| **`Lobby-East Maglock`** (`pl-east-03`) | `Cloud Starter` | `LAST-GASP` (`#EF4444`) | `0.00V` · `BAT 9.82V` · `LOCK 0.00V` · `0.00A` · `USB-C 5.0V` | `Offline 2m ago` |
| **`Server-Rm CCTV`** (`pl-cctv-04`) | `Local Open $0` | `MAINT 14:20` (`#F59E0B`) | `12.18V` · `BAT 12.80V` · `LOCK N/A` · `1.12A` · `31.0°C` | `Wi-Fi 192.168.1.44` |

#### Интерактивные сценарии и состояния
- **Тап по карточке:** переход на `/dashboard/:deviceId`.
- **Поток `+ Add PSULogger (QR / Wi-Fi AP)` (`ModalBottomSheet` в 3 шага):**
  1. *Выбор способа:* Вкладка `Scan QR` (имитация видоискателя камеры + кнопка `Simulate QR Scan: PL-NET-1.0 #A4CF12`) или `Wi-Fi AP` (инструкция `Удерживайте SETUP 3 сек → подключитесь к PSULogger-XXXX → 192.168.4.1`).
  2. *Режим работы:* `RadioListTile` — `Local Open ($0 Forever — LAN/MQTT/SNMP)` vs `Zero-IT Cloud mTLS (90-Day Pro Trial)`.
  3. *Итог:* Прогресс-бар подключения (`mTLS Handshake... OK`) → кнопка `Open Dashboard`.
- **Empty State:** При фильтрации без совпадений — иконка щита, текст `Нет шкафов по фильтру`, кнопка `Сбросить фильтр`.

---

### Screen 2 — `Dashboard & 1-Click Presets` (`/dashboard/:deviceId`)

**Назначение:** Оперативный мониторинг всех 6 каналов `PL-NET-1.0` и настройка типового шкафа в 1 клик.

#### UI-секции и Flutter-виджеты
1. **Sticky Status Header (`SliverAppBar` pinned):**
   - Заголовок: `IDF-2A Main Access` + подзаголовок `PL-NET-1.0 · MAC A4:CF:12:8B:44:10`.
   - Панель быстрых действий (`Row` из чипов):
     - `Maintenance Mode` (`PopupMenuButton` / `ChoiceChip`: `Off`, `15m`, `1h`, `4h`). При включении появляется янтарный баннер: `MAINTENANCE ACTIVE (14:52 left) — External alerts muted, LittleFS logging active, MQTT maintenance:true`.
     - `Mute Buzzer` (`OutlinedButton.icon` — при активной тревоге меняет состояние на `Ack'd`).
     - `mTLS` чип: `mTLS OK · 28 ms` (или в режиме `Local Open $0` кнопка `Enable Zero-IT mTLS` → открывает upsell-диалог).
2. **`1-Click Cabinet Presets` (`SizedBox(height: 84)` + `ListView.separated` horizontal):**
   - 4 карточки-кнопки:
     1. `12V ENFORCER EAP` (`EAP-3D4 / 5D5Q · 2.2kΩ EOL`)
     2. `24V Altronix + ACM8` (`Fail-Safe Maglock · FACP 10s`)
     3. `24VAC Strike` (`Fail-Secure · 0V Idle · Auto RMS`)
     4. `CCTV 12V DC` (`SAV9D / SAV18D · No Lock`)
   - Тап открывает `AlertDialog` с перечнем применяемых порогов и кнопкой `Apply Preset` → `SnackBar`.
3. **6 Live Telemetry Cards (`SliverGrid` 2 колонки, `childAspectRatio: 1.15`):**
   Каждая карточка имеет левую полосу `4 px` в цвет физического порта:
   - **Карточка 1 — `PWR IN` (`#F97316` Orange · `VDC / GND`):**
     - Значение: `13.64 V` (`12V Auto`), статус `OK`.
     - Низ: `Min 13.41V · Max 13.70V · 0 Sags`.
   - **Карточка 2 — `BAT MON` (`#10B981` Green · `B+ / GND`):**
     - Значение: `13.58 V` (`Float OK`), статус `SOH 94%`.
     - Низ: `12V SLA · dV/dt: Normal`.
   - **Карточка 3 — `LOCK SENSE` (`#EAB308` Yellow · `LOCK+ / LOCK-`):**
     - Значение: `24.18 VAC` (`RMS Auto`), статус `Always-On / Maglock`.
     - Низ: `0 PTC/FACP Trips · 0 Sags`.
   - **Карточка 4 — `AC MON CT` (`#3B82F6` Blue · `CT+ / CT-`):**
     - Значение: `0.48 A` (`20A Clamp`), статус `Mains OK`.
     - Низ: `Peak 0.72A · Loss <0.05A`.
   - **Карточка 5 — `RELAY IN` (`#94A3B8` Slate · `AC / BAT / COM`):**
     - Значение: `AC: OK` · `BAT: OK`.
     - Низ: `2.2 kΩ EOL: 2.21 kΩ / 2.19 kΩ`.
   - **Карточка 6 — `TEMP & TAMPER` (`#A855F7` Purple · `NTC / SW`):**
     - Значение: `34.6 °C` (`Onboard`), статус `Door Closed`.
     - Низ: `Warn >45°C · Tamper: NC`.
4. **Incident / Forensics Quick Banner:**
   - При наличии недавнего `Sag` или `FACP Trip` в буфере: карточка `Last Event: LOCK_SAG (-18.4%, 120ms) @ 14:22:08` с кнопкой `Open 10 Hz Forensics` → `/forensics/:deviceId`.

---

### Screen 3 — `Thresholds & Inputs (Calibration)` (`/calibration/:deviceId`)

**Назначение:** Точная калибровка всех 6 входных каналов с отображением живого значения АЦП рядом с каждым полем.

#### UI-секции и Flutter-виджеты
1. **Top Bar & Unsaved Bar:**
   - Заголовок `Thresholds & Calibration`.
   - При изменении любого поля снизу появляется `StickyBottomBar`: `Unsaved changes` + кнопки `Reset` и `Save & Apply`.
2. **6 Color-Coded `ExpansionTile` Accordions:**
   В заголовке каждого аккордеона: цветная метка порта + название + **живой бейдж АЦП** (`JetBrains Mono`, обновляется в мокапе каждую секунду ±0.01).

   - **Accordion 1: `PWR IN` (`#F97316`) · `LIVE: 13.64 V (ADC 2841)`**
     - `SegmentedButton`: `Nominal Mode` (`Auto-Detect` | `12V` | `24V` | `48V`).
     - `Slider` + числовое поле: `Under-Voltage Warn` (`11.8 V`, шаг `0.1V`).
     - `Slider` + числовое поле: `Under-Voltage Crit` (`11.0 V`).
     - `Slider` + числовое поле: `Over-Voltage Crit` (`14.8 V`).
     - `Row`: `Sag ΔV` (`1.5 V`) + `Duration` (`100 ms`).
     - `Slider`: `Hysteresis` (`0.4 V`).

   - **Accordion 2: `LOCK SENSE` (`#EAB308`) · `LIVE: 24.18 VAC RMS`**
     - `DropdownButtonFormField` / `RadioGroup`: `Lock Rail Mode`:
       - `Always-On Bus / ACM8 Input`
       - `Fail-Safe Maglock (12/24V Idle)`
       - `Fail-Secure Strike (0V Idle, 12/24V Grant)`
     - `SegmentedButton`: `Signal Type` (`Auto DC/24VAC` | `Force DC` | `Force 24VAC`).
     - `DropdownButtonFormField`: `Nominal Rail` (`Auto` | `12V DC` | `24V DC` | `24V AC`).
     - `Row`: `Lock Sag Threshold` (`> 15%` / `< 20.4V`) + `Duration` (`100 ms`).
     - `Slider`: `FACP / PTC Trip (0V Hold-Off)` (`0–300 s`, по умолчанию `10 s` для Maglock, `2 s` для Always-On; **автоматически `Disabled` с пояснением при выборе `Fail-Secure Strike`**).

   - **Accordion 3: `BAT MON` (`#10B981`) · `LIVE: 13.58 V (Float OK)`**
     - `SegmentedButton`: `Battery Bank` (`Disabled` | `12V SLA` | `24V SLA`).
     - `RangeSlider`: `Float OK Window` (`13.2 – 13.8 V`).
     - Числовые поля: `Low-Batt Warn` (`12.0 V`), `Low-Batt Crit` (`11.2 V`), `Deep-Discharge` (`10.5 V`).
     - `SegmentedButton`: `SOH dV/dt Sensitivity` (`Off` | `Low` | `Med` | `High`).

   - **Accordion 4: `AC MON CT` (`#3B82F6`) · `LIVE: 0.48 A (Noise: 0.01 A)`**
     - `SegmentedButton`: `CT Clamp Rating` (`10A` | `20A` | `30A` | `50A` | `Custom`).
     - Поле: `AC Loss Threshold` (`0.05 A`).
     - `Row`: `Overload Warn` (`80% · 16.0 A`) / `Crit` (`95% · 19.0 A`).
     - `OutlinedButton.icon`: `Calibrate Zero` (при нажатии показывает `Calibrating...` → `Zero Offset Saved: 0.02 A`).

   - **Accordion 5: `RELAY IN` (`#94A3B8`) · `LIVE: AC 2.21 kΩ · BAT 2.19 kΩ`**
     - `AC Channel Polarity`: `SegmentedButton` (`NO` | `NC`) + `Switch` `2.2 kΩ EOL`.
     - `BAT Channel Polarity`: `SegmentedButton` (`NO` | `NC`) + `Switch` `2.2 kΩ EOL`.
     - Легенда 4 состояний EOL (видна при `EOL = ON`): `~2.2 kΩ Normal` · `0 Ω Short Tamper` · `∞ Ω Open Tamper` · `Alarm`.
     - `Slider`: `Relay Debounce` (`200 ms`, диапазон `50–10000 ms`).

   - **Accordion 6: `Temp & Tamper` (`#A855F7`) · `LIVE: 34.6 °C · NC Closed`**
     - `SegmentedButton`: `Unit` (`°C` | `°F`) + `NTC Source` (`Onboard` | `External Probe`).
     - `High Temp Warn / Crit` (`45°C / 55°C`), `Low Temp Warn` (`0°C`).
     - `SegmentedButton`: `Tamper Polarity` (`Disabled` | `NO` | `NC`).

---

### Screen 4 — `Pre-Fault Black-Box & 10 Hz Forensics` (`/forensics/:deviceId`)

**Назначение:** Разбор корневых причин инцидентов («кто виноват» — электрики, СКУД или БП) по осциллограмме `30s @ 1 Hz + 2s @ 10 Hz`.

#### UI-секции и Flutter-виджеты
1. **Black-Box Capacity Header (`Card`):**
   - Текст: `Black-Box Buffer: 34 / 50 Dumps (320 KB LittleFS)` · `Mode: 30s @ 1 Hz + 2s @ 10 Hz`.
   - `LinearProgressIndicator(value: 0.68)`.
2. **Multi-Rail Oscillogram Chart (`Card` + `CustomPainter` / `LineChart`):**
   - Переключатель масштаба (`SegmentedButton`): `Full 30s (1 Hz)` | `Trigger Zoom 2s (10 Hz)`.
   - Серии данных (чекбоксы-пилюли в цвет клемм): `PWR IN (#F97316)`, `LOCK SENSE (#EAB308)`, `BAT MON (#10B981)`, `AC MON CT (#3B82F6)`.
   - Вертикальная пунктирная линия `T = 0.0s (TRIGGER)` с тултипом точных значений при тапе/скруббинге.
3. **Root-Cause Diagnostic Card (`Container`):**
   - Иконка анализа + вердикт для выбранного дампа:
     `Предупреждение: LOCK SENSE просел до 18.2V (-24%) на 120 мс при стабильном PWR IN (24.1V). Причина: подклинивание соленоида замка или падение на кабеле 18/2.`
4. **Export Actions (`Row`):**
   - `FilledButton.icon`: `Share Forensic PDF`
   - `OutlinedButton.icon`: `Export 10 Hz CSV`
5. **Last 50 Fault Dumps (`ListView.builder`):**
   - Каждая строка: `#42` · `2026-12-24 14:22:08` · чип триггера (`LOCK_SAG`, `AC_FAIL`, `PWR_BROWNOUT`, `FACP_TRIP`) · чип `Reset Reason` (`POR`, `Brownout`, `WDT`, `OTA`) · `Min: 18.2V`.
   - Тап по строке подгружает этот дамп на график осциллограммы сверху.

---

### Screen 5 — `Alerts, Anti-Spam & Integrations` (`/hub/:deviceId/alerts`)

**Назначение:** Настройка матрицы важности, анти-спам таймеров, локального зуммера и каналов доставки (`$0 Open MQTT`, `SNMP v2c`, `Mini-SaaS Webhooks`).

#### UI-секции и Flutter-виджеты
1. **Severity Matrix (`Card` + `DataTable` / компактная сетка):**
   - Строки: `INFO`, `WARNING`, `CRITICAL`, `RECOVERY`.
   - Колонки (чекбоксы): `Buzzer`, `MQTT`, `SNMP`, `Webhook/Email`.
2. **Hold-Off, Cooldown & Flap Detection (`Card`):**
   - `AC Fail Hold-Off`: `60 s` (`5–300 s`).
   - `Voltage Sag Min Duration`: `100 ms` (`100–2000 ms`).
   - `FACP / PTC Hold-Off`: `10 s`.
   - `USB-C Last-Gasp`: `0 ms (Instant Site-Dark Alert)` (read-only индикатор).
   - `Alert Cooldown`: `5 min` (`1–60 min`).
   - `Flap Detection`: `Switch` (`ON`) — `> 5 transitions / 10 min → FLAPPING`.
3. **Buzzer & FAULT LED (`Card`):**
   - `SwitchListTile`: `Onboard Buzzer` (`ON`), `Min Severity: WARNING`, `Quiet Hours: 22:00–07:00`.
   - `SegmentedButton`: `FAULT LED` (`Latching (Ack)` | `Auto-Clear`).
   - `OutlinedButton`: `Acknowledge / Mute Now`.
4. **Open MQTT — `$0 Forever` (`ExpansionTile`):**
   - `Switch` `Enable MQTT`, поля: `Host` (`mqtt.facility.local`), `Port` (`8883`), `Switch` `TLS + CA Cert`, `User/Pass`, `Topic Prefix` (`psulogger/idf-2a`), `Heartbeat` (`60 s`), `Retain` (`ON`), `LWT Topic` (`.../status -> offline`).
5. **SNMP v2c (`ExpansionTile`):**
   - `Switch` `Enable SNMP`, `Read Community` (`public_ro`), `Trap Target IP:Port` (`10.20.1.50:162`), `Trap Community`, `Min Severity` (`WARNING`).
6. **Mini-SaaS Webhooks & Email (`ExpansionTile`):**
   - Статус: `mTLS Tunnel Active` + `QR / Token Enrollment`.
   - Провайдер вебхука (`DropdownButtonFormField`): `ConnectWise PSA` | `ServiceNow` | `HaloPSA` | `Slack` | `MS Teams` | `Custom JSON`.
   - Поле `Webhook URL`, список `Email Recipients`, `SwitchListTile` `Daily Health Digest (08:00)`.
   - **Кнопка `Send Test Alert` (`FilledButton.icon`):** отправляет тестовый пакет по активным каналам и выводит результат (`MQTT: OK (14ms) · Webhook: 200 OK · Buzzer: Beep`).

---

### Screen 6 — `Logging & Ring Buffer (2 MB LittleFS)` (`/hub/:deviceId/logging`)

**Назначение:** Управление кольцевым буфером `1.5 MB` (запись `24 байта`), защита Flash от износа и экспорт истории.

#### UI-секции и Flutter-виджеты
1. **`Log Interval` + Live Retention Calculator (`Card`):**
   - `SegmentedButton<int>`: `1m` | `5m` | `15m` | `60m` (по умолчанию `5m`).
   - **Динамическая карточка расчёта (`AnimatedSwitcher`):** при переключении сегмента мгновенно пересчитывает показатели для `1.5 MB` (`1,572,864 B`):
     - При `1m`: `1,440 зап./сут · ~33.8 KiB/сут · ~1.01 MB/30д · Глубина: 45.5 дней (~1.5 мес.)`
     - При `5m`: `288 зап./сут · ~6.9 KB/сут · ~207 KB/30д · Глубина: 227.5 дней (~7.5 мес.)`
     - При `15m`: `96 зап./сут · ~2.3 KB/сут · ~69 KB/30д · Глубина: 682.7 дней (~22.4 мес.)`
     - При `60m`: `24 зап./сут · 576 B/сут · ~17.3 KB/30д · Глубина: 2,730 дней (~7.5 лет)`
2. **RAM Flush & Wear-Leveling (`Card`):**
   - `SegmentedButton`: `RAM Flush Interval` (`15m` | `30m` | `60m [Default]`).
   - Подсказка: `Emergency Flush срабатывает мгновенно при Brownout, OTA и WDT`.
3. **Pre-Fault Trigger Mask (`Card`):**
   - `SegmentedButton`: `Window` (`30s (~50 dumps)` | `60s (~25 dumps)`).
   - `Wrap` из `FilterChip`: `AC Fail`, `PWR IN Sag/Crit`, `LOCK SENSE Sag/FACP`, `CT Overload/Drop`, `BAT Low/Crit`, `Tamper`.
4. **LittleFS Storage Breakdown (`Card`):**
   - Сегментированная полоса `2.0 MB Total`:
     - `1.5 MB` Ring History (`960 KB / 1,536 KB` — `62.5%` Orange/Green)
     - `320 KB` Pre-Fault Black-Box (`218 KB / 320 KB` — `68.1%` Yellow)
     - `196 KB` Metadata & Wear-Leveling Reserve (Slate)
5. **Export CSV (`FilledButton.icon`):**
   - Выбор периода (`Last 24h`, `Last 7d`, `Last 30d`, `Full Buffer`), кнопка `Export CSV` → имитация скачивания `psulogger_idf2a_2026-12-24.csv`.

---

### Screen 7 — `Network, Security & System` (`/hub/:deviceId/system`)

**Назначение:** Сетевые интерфейсы (`W5500` / `Wi-Fi`), корпоративное время `NTP`, права доступа `RBAC`, безопасная `OTA` и диагностика.

#### UI-секции и Flutter-виджеты
1. **`LAN W5500 (Non-PoE)` (`Card`):**
   - `SegmentedButton`: `DHCP` | `Static IP`.
   - `JetBrains Mono` поля: `IP: 10.20.4.118`, `Mask: 255.255.255.0`, `GW: 10.20.4.1`, `MAC: A4:CF:12:8B:44:10`, `Link: 100 Mbps Full-Duplex`.
2. **`Wi-Fi` (`Card`):**
   - `SegmentedButton`: `Off (IT-Strict LAN)` | `STA` | `STA + AP Fallback`.
   - При `STA`: `SSID: Corp-OT-Net`, `RSSI: -58 dBm`, `AP Fallback: PSULogger-4410 (при потере сети или SETUP 3s)`.
3. **`NTP & Timezone` (`Card`):**
   - Поля: `Primary NTP` (`ntp.corp.local`), `Secondary NTP` (`pool.ntp.org`), `Timezone` (`America/New_York · EST/EDT`).
   - Статус синхронизации: зелёный пилл `Synced · 2026-12-24 14:25:10` (или жёлтый `unsynced` при холодном старте без сети).
4. **`Auth & RBAC` (`Card`):**
   - `ListTile`: `Admin Password` (бейдж `Default Changed` / предупреждение `Change Required`), кнопка `Update`.
   - `SwitchListTile`: `Read-Only Viewer Role` (клиентский доступ без прав редактирования).
   - `SwitchListTile`: `HTTPS Web-UI` (`ON`).
5. **`Signed OTA + 60s Auto-Rollback` (`Card`):**
   - Текущая прошивка: `v1.4.2-signed (Slot: OTA_0)`.
   - Индикатор защиты: `60s Boot Watchdog Auto-Rollback Enabled`.
   - Кнопки: `Check Updates` / `Upload .bin`.
6. **`Backup & Diagnostics` (`Card`):**
   - `Row`: `Export Encrypted JSON` / `Import Encrypted JSON`.
   - Телеметрия системы (`JetBrains Mono`): `Reset Reason: POR (Power-On Reset)`, `Uptime: 42d 11h 18m`, `Pre-Crash Uptime: 118d 04h 02m`.
   - `OutlinedButton` (красный `#EF4444`): `Factory Reset` → `AlertDialog` подтверждения (эквивалент удержания `SETUP` 10 сек).

---

### Screen 8 — `Cloud RMR & Compliance Reports (Mini-SaaS)` (`/hub/:deviceId/cloud`)

**Назначение:** Инструменты монетизации для интегратора (RMR), автоматический комплаенс `NFPA 72 / TJC` и превью аппаратного апселла `v2.0 4G LTE`.

#### UI-секции и Flutter-виджеты
1. **Subscription & Value Banner (`Card`):**
   - Бейдж: `Integrator Pro / RMR · 90-Day QR Trial (74 days left)`.
   - Сравнение: `Local Open ($0 Forever) всегда остаётся бесплатным. Cloud добавляет mTLS, 36-мес. архив и отчёты.`
2. **White-Label Client Health Report Preview (`Card`):**
   - Мини-макет листа PDF: слот логотипа интегратора (`Apex Security Systems`), заголовок `Monthly Power Health Report — IDF-2A`.
   - 4 KPI-плашки: `Uptime: 99.98%`, `Battery Tests: 4 Passed`, `Grid Sags: 3 Caught`, `Lock Failures: 0`.
   - Кнопка `Generate & Share PDF` → открывает предпросмотр / статус отправки клиенту.
3. **`NFPA 72 / TJC / HIPAA` 36-Month Audit Log (`Card`):**
   - Бейдж: `Tamper-Evident · EC.02.05.07 & LS.01.02.01`.
   - Фильтр: `All` | `FACP / FAI Releases` | `Battery Transfers`.
   - Таблица последних событий (`JetBrains Mono`): `12/24 09:00 · FAI Test · LOCK 0.0V (14s) · PASS`, `12/18 03:12 · AC Transfer · BAT 12.9V→12.6V · PASS`.
   - Кнопка `1-Click Export 36m Audit (PDF / CSV)`.
4. **Passive SLA Battery SOH (`Card`):**
   - Мини-график `dV/dt` с учётом температуры шкафа (`NTC`).
   - Прогноз: `IDF-2A: 94% SOH (Good)` · `Gate-North: 61% SOH — Рекомендуется замена SLA в течение 45 дней`.
5. **`v2.0 Pro Hardware Preview: Cellular 4G LTE` (`Card` с бирюзовой рамкой `#06B6D4`):**
   - Заголовок: `PSULogger v2.0 (ESP32-S31 + 4G USB LTE Add-on)`.
   - Описание: `USB 2.0 High-Speed OTG (5V @ 1.5A) + Whitelisted 4G USB-модем (CDC-ACM / PPP) через mTLS Reverse-Tunnel для объектов без проводного интернета (обход CGNAT).`
   - Кнопка `Request v2.0 Fleet Upgrade`.
