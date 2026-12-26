# PSULogger (`Model PL-NET-1.0`) — Спецификация настроек и конфигурации Web-UI

**Аппаратная база:** `ESP32-S3` + `W5500` (10/100 LAN, non-PoE) + `Wi-Fi` + `2 MB LittleFS` + `11` клемм (`5.0 mm` pluggable TB) + `USB-C BACKUP / PWR`  
**Связанные документы:** [PSULogger_Port_Spec_v1.md](PSULogger_Port_Spec_v1.md) · [SAAS_GROW.md](SAAS_GROW.md)

---

## 1. Пороги алертов и калибровка входов (`Thresholds & Input Modes`)

### 1.1. `PWR IN` (`V_BUS`, оранжевый 2-pin TB: `VDC`, `GND`, `5–48V DC`, замер до диода обратной полярности)
| Параметр UI | Тип / Диапазон | Значение по умолчанию | Инженерная логика |
| :--- | :--- | :--- | :--- |
| `Nominal Voltage Mode` | `Auto-Detect` / `Manual (12V / 24V / 48V)` | `Auto-Detect` | При `Auto-Detect` номинал фиксируется при старте по окнам (`9–16V` → `12V`, `18–32V` → `24V`, `36–54V` → `48V`). `Manual` обязателен при запуске на сильно разряженной шине. |
| `Under-Voltage Warning` | `V` (шаг `0.1V`) | `11.8V` (`12V`) / `23.6V` (`24V`) / `44.0V` (`48V`) | Предупреждение о просадке БП или переходе на подсевшую АКБ. |
| `Under-Voltage Critical` | `V` (шаг `0.1V`) | `11.0V` (`12V`) / `22.0V` (`24V`) / `41.0V` (`48V`) | Критический порог риска отвала контроллеров СКУД / считывателей. |
| `Over-Voltage Critical` | `V` (шаг `0.1V`) | `14.8V` (`12V`) / `29.5V` (`24V`) / `56.0V` (`48V`) | Защита от неисправности цепи заряда / разгона импульсного БП. |
| `Sag Trigger (ΔV + Duration)` | `ΔV` (`0.5–5.0V`) + `ms` (`100–2000 ms`) | `ΔV ≥ 1.5V` (`12V`) / `3.0V` (`24V`), `≥ 100 ms` | Опрос `10 Hz` (`100 ms`) в RAM: фиксирует кратковременные провалы шины (inrush-токи, просадка сети) без ложных срабатываний основного аларм-порога и без износа Flash. |
| `Hysteresis` | `V` (шаг `0.1V`) | `0.4V` (`12V`) / `0.8V` (`24V`) / `1.5V` (`48V`) | Предотвращает дребезг `WARNING/RECOVERY` на границе порога. |

### 1.2. `LOCK SENSE` (`V_LOCK`, жёлтый 2-pin TB: `LOCK+`, `LOCK-`, изолированный дифференциальный вход `0–30V AC/DC`)
Критически важная настройка для разделения реальных аварий (`ACM8 PTC Trip`, `FACP / FAI` сброс, подклинивание замка) и штатной работы защёлок.

| Параметр UI | Тип / Диапазон | Значение по умолчанию | Инженерная логика |
| :--- | :--- | :--- | :--- |
| `Lock Rail Mode` | `Always-On Bus / ACM8 Input` / `Fail-Safe Maglock (12/24V Idle)` / `Fail-Secure Strike (0V Idle, 12/24V on Grant)` | `Always-On Bus / ACM8 Input` | **1) `Always-On Bus / ACM8 Input`:** шина питания замков постоянно под напряжением. Падение до `0V` = авария (`PTC Trip` или `FACP`).<br>**2) `Fail-Safe Maglock`:** в покое `12/24V`, падение до `0V` штатно только при проходе/пожаре; длительный `0V` (> `FACP Hold-Off`) = `FACP / PTC Trip`.<br>**3) `Fail-Secure Strike`:** в покое `0V` (алерты по `0V` отключены!), контроль просадок (`Sag`) и перегрузки срабатывает **только в момент подачи импульса открытия (`Grant`)**. |
| `Signal Type` | `Auto-Detect (DC / 24VAC RMS)` / `Force DC` / `Force 24VAC RMS` | `Auto-Detect` | Автоопределение постоянного напряжения (`12/24V DC`, нечувствительно к полярности) или переменного `24V AC 50/60 Hz RMS` на частоте опроса `10 Hz`. |
| `Nominal Rail Voltage` | `Auto` / `12V DC` / `24V DC` / `24V AC` | `Auto` | База для расчёта порогов просадки. |
| `Lock Sag Threshold` | `V` (или `%` от номинала) + `ms` (`100–2000 ms`) | `Drop > 15%` (напр. `< 10.2V` для `12V`, `< 20.4V` для `24V`), `≥ 100 ms` | Ловит просадки `50–200 ms` при срабатывании соленоидов/защёлок (плохой кабель `18/2`, подклинивающий замок). |
| `FACP / PTC Trip (0V Hold-Off)` | `0–300 s` (шаг `1 s`) | `10 s` (для `Maglock`) / `2 s` (для `Always-On Bus`) / `Disabled` (для `Strike`) | Таймер удержания `0V` (`< 2.0V`): отсекает штатное открытие двери по СКУД (3–7 сек) от реального срабатывания пожарной разблокировки `FACP / FAI` или отключения самовосстанавливающегося предохранителя `ACM8 PTC`. |

### 1.3. `BAT MON` (зелёный 2-pin TB: `B+`, `GND`, параллельный высокоомный отвод от SLA АКБ)
| Параметр UI | Тип / Диапазон | Значение по умолчанию | Инженерная логика |
| :--- | :--- | :--- | :--- |
| `Battery Bank Config` | `Disabled` / `12V SLA (1×12V)` / `24V SLA (2×12V)` | `12V SLA` | Задаёт базовую сетку порогов для свинцово-кислотных АКБ. |
| `Float OK Window` | `Min–Max V` | `13.2–13.8V` (`12V`) / `26.4–27.6V` (`24V`) | Нормальное окно буферного подзаряда при наличии AC. Выход вверх → перезаряд/кипение; вниз → нет заряда. |
| `Low-Batt Warning` | `V` | `12.0V` (`12V`) / `24.0V` (`24V`) | ~40–50% остаточной ёмкости под нагрузкой при пропадании AC. |
| `Low-Batt Critical` | `V` | `11.2V` (`12V`) / `22.4V` (`24V`) | Предаварийный уровень перед отключением нагрузки БП (LVD). |
| `Deep-Discharge Alert` | `V` | `10.5V` (`12V`) / `21.0V` (`24V`) | Критический разряд — необратимая сульфатация пластин SLA, требуется замена АКБ. |
| `SOH dV/dt Sensitivity` | `Off` / `Low` / `Medium` / `High` | `Medium` | Пассивная оценка деградации (SOH) по скорости падения напряжения `dV/dt` во время реальных отключений AC с учётом температуры шкафа (`NTC`). |

### 1.4. `AC MON CT` (синий 2-pin TB: `CT+`, `CT-`, внешний разъёмный трансформатор тока на вводе 110/220V AC)
| Параметр UI | Тип / Диапазон | Значение по умолчанию | Инженерная логика |
| :--- | :--- | :--- | :--- |
| `CT Clamp Rating` | `10A` / `20A` / `30A` / `50A` / `Custom (mV/A или mA/A)` | `20A` | Масштабирование АЦП под установленную клипсу (`0–50 mA` или `0–1V AC` в зависимости от ревизии PCB). |
| `AC Loss Threshold` | `A` (`0.01–0.50 A`) | `< 0.05 A` | Ток ниже порога при отсутствии шума = выбит автомат ввода / отключено 110/220V AC до БП. |
| `Overload Warning / Crit` | `A` (шаг `0.1 A`) | `Warn: 80% CT` / `Crit: 95% CT` | Обнаружение КЗ в первичной цепи, перегрузки или деградации БП. |
| `Zero-Load Calibration` | Кнопка `Calibrate Zero` + `Noise Floor (A)` | `0.02 A` | Фиксация нулевого смещения АЦП при обесточенном/снятом зажиме для исключения наводок. |

### 1.5. `RELAY IN` (чёрный 3-pin TB на нижней грани: `AC`, `BAT`, `COM`, сухие контакты от Form-C реле БП)
| Параметр UI | Тип / Диапазон | Значение по умолчанию | Инженерная логика |
| :--- | :--- | :--- | :--- |
| `Input Polarity (AC / BAT)` | Независимо: `NO (Alarm on Close)` / `NC (Alarm on Open)` | `NC (Alarm on Open)` | Подключение к `NO` или `NC` контактам Form-C реле на плате БП. |
| `2.2 kΩ EOL Supervision` | `Toggle (On / Off)` на канал (`AC`, `BAT`) | `Off` (или `On` в пресетах `EAP` с DIP EOL) | Различает 4 состояния шлейфа: `~2.2 kΩ` (Normal), `0 Ω` (Short Tamper / Fault), `∞ Ω` (Open Tamper / Wire Cut), шунт/переключение (Alarm). |
| `Relay Debounce` | `50–10000 ms` | `200 ms` | Подавление дребезга механических контактов реле. |

### 1.6. `NTC Temp` и `Tamper`
| Параметр UI | Тип / Диапазон | Значение по умолчанию | Инженерная логика |
| :--- | :--- | :--- | :--- |
| `Temperature Unit` | `°C` / `°F` | `°C` (в US-пресетах `°F`) | Единицы отображения в Web-UI, логах и алертах. |
| `High Temp Warn / Crit` | `°C` (`0–85°C`) | `Warn: 45°C (113°F)` / `Crit: 55°C (131°F)` | Перегрев внутри металлического шкафа резко сокращает срок жизни SLA АКБ. |
| `Low Temp Warning` | `°C` (`-30–20°C`) | `0°C (32°F)` | Важно для уличных шкафов и воротных контроллеров. |
| `NTC Source` | `Onboard` / `External Battery Probe` | `Onboard` | Выбор источника температуры (плата vs выносной датчик на АКБ). |
| `Tamper Polarity` | `Disabled` / `NO` / `NC` | `NC` (при подключении концевика) | Корреляция вскрытия шкафа с пропаданием `AC MON CT` или `LOCK SENSE`. |

---

## 2. Типы алертов, защита от ложных срабатываний и маршрутизация (`Alerts & Routing`)

### 2.1. Уровни важности (`Severity Levels`)
- `INFO` — загрузка модуля (`Reset Reason: POR/OTA`), включение/выключение `Maintenance Mode`, ежедневный дайджест (`Daily Health Digest`).
- `WARNING` — `Under-Voltage Warn`, `High Temp Warn`, `Low-Batt Warn`, единичный `Sag`, деградация `SOH dV/dt`.
- `CRITICAL` — `AC Fail`, `Under-Voltage Crit`, `Deep-Discharge`, `FACP / PTC Trip`, `2.2 kΩ EOL Tamper (Open/Short)`, `Tamper Door Open`, `USB-C Last-Gasp (Site Dark)`, `Reset Reason: Brownout / WDT`.
- `RECOVERY` — закрытие инцидента (с длительностью простоя и `Min/Max` значениями).

### 2.2. Таймеры удержания и анти-спам (`Hold-Off & Anti-Spam`)
- **`AC Fail` Hold-Off:** `60 s` по умолчанию (`5–300 s`) — отсекает кратковременные переключения сети/генератора.
- **`Voltage Sag` Min Duration:** `100 ms` (`100–2000 ms`) на `10 Hz` опросе.
- **`FACP / PTC Trip` Hold-Off:** `10 s` (`Maglock`) / `2 s` (`Always-On Bus`).
- **`USB-C Last-Gasp`:** `0 ms` (мгновенная отправка *«AC Lost + Battery Dead — Site Dark»* при `V_BUS=0` и `BAT=0` при живом `USB-C 5V`).
- **`Alert Cooldown`:** `5 min` (`1–60 min`) — блокировка повторных уведомлений при нестабильной сети.
- **`Flap Detection`:** статус `FLAPPING` при > `5` переключениях за `10` мин (1 сводный алерт + подавление до стабилизации).
- **`Maintenance / Test Mode`:** таймер `15 min` / `1 h` / `4 h` — глушит внешние алерты (`Email/Webhook/SNMP/Buzzer`), маркирует `MQTT` флагом `"maintenance": true`, но **продолжает запись в `LittleFS`**.

### 2.3. Каналы доставки (`Delivery Channels`)
- **`Onboard Buzzer`:** `Enable/Disable`, `Min Severity`, `Quiet Hours`, кнопка `Acknowledge / Mute` (или короткое нажатие `SETUP`).
- **`FAULT LED` (Red):** `Latching` (горит до `Ack`) / `Auto-Clear`.
- **`Open MQTT` (`$0` Forever):** `Broker Host/Port`, `TLS` + CA cert, `User/Pass`, `Topic Prefix`, `Publish Mode` (`On Change` + `Heartbeat 30–3600s`), `Retain`, `LWT (offline)`.
- **`SNMP v2c`:** `Read Community`, `Trap Target IP/Port (162)`, `Trap Community`, `Min Severity`.
- **`Webhook / Email` (`Mini-SaaS`):** `QR / Token Enrollment`, `mTLS Tunnel`, `Webhook URL` (Slack/Teams/ConnectWise/ServiceNow/HaloPSA), `Email Recipients`, `Daily Health Digest`.

---

## 3. Частота записи данных и размер кольцевого буфера (`Data Logging & Ring Buffer`)

Аппаратный бюджет Flash: **`2 MB LittleFS`** (`~1.85 MB` полезной ёмкости: **`1.5 MB`** под кольцевую историю + **`320 KB`** под `Pre-Fault Black-Box` + `~196 KB` резерв метаданных/выравнивания износа). Размер записи: **`24 байта`**.

| `Log Interval` | Записей / сутки | Объём / сутки | Объём / 30 дн. | Глубина в `1.5 MB` (`1,572,864 B`) | Назначение |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`1 min`** | `1,440` | `~33.8 KiB` | `~1.01 MB` | **`45.5 дней` (~1.5 мес.)** | Отладка проблемного объекта |
| **`5 min` [Default]** | **`288`** | **`~6.9 KB`** | **`~207 KB`** | **`227.5 дней` (~7.5 мес.)** | **Стандарт (`6–8 мес.`)** |
| **`15 min`** | `96` | `~2.3 KB` | `~69 KB` | **`682.7 дней` (~22.4 мес.)** | Долгосрочный архив |
| **`60 min`** | `24` | `576 B` | `~17.3 KB` | **`2,730 дней` (~7.5 лет)** | Сверхдлинный архив |

- **`RAM Flush Interval` (Wear-Leveling):** `15 min` / `30 min` / **`60 min` [Default]** + немедленный **`Emergency Flush`** при `Brownout`, `OTA` и `WDT`.
- **`Pre-Fault Black-Box` (`320 KB`):** `30s` [Default] или `60s` истории `1 Hz` + `2s` окно `10 Hz` вокруг триггера (`~50` последних аварийных снимков при `30s` режиме). Настраиваемая `Trigger Mask` (`AC Fail`, `PWR IN Sag/Crit`, `LOCK SENSE Sag/FACP`, `CT Overload/Drop`, `BAT Low/Crit`, `Tamper`).

---

## 4. Сеть, безопасность, время и система (`Network & System`)

- **`LAN W5500`:** `DHCP` [Default] / `Static IP`, `MAC`, `Link Speed`.
- **`Wi-Fi`:** `Disabled (IT-Strict LAN Only)` / `STA` / `STA + AP Fallback` [Default] (поднимает `PSULogger-XXXX` при потере сети или удержании `SETUP` 3 сек).
- **`NTP & Timezone`:** `Primary/Secondary NTP` (поддержка локального корпоративного NTP), `Timezone + DST`, флаг `unsynced` при холодном старте без сети.
- **`Web-UI Auth & RBAC`:** `Admin` (смена пароля при первом входе) + `Read-Only Viewer`, опциональный `HTTPS`.
- **`OTA + Auto-Rollback`:** `OTA_0 / OTA_1`, проверка цифровой подписи, авто-откат через `60 s` при сбое старта.
- **`Backup / Diagnostics`:** экспорт/импорт **`Encrypted JSON`** конфигурации, отображение `Reset Reason`, `Pre-Crash Uptime`, `Factory Reset` (кнопка в UI / `SETUP` 10 сек).

---

## 5. UX-группировка в Web-UI (настройка шкафа < 60 секунд)

1. **`Dashboard & Quick Setup`:** живые показания всех клемм, `Maintenance Mode`, `Mute Buzzer`, QR-привязка `Mini-SaaS` и **`1-Click Cabinet Presets`**:
   - `12V ENFORCER EAP-3D4 / EAP-5D5Q`
   - `24V Altronix + ACM8 (Fail-Safe)`
   - `24V AC Lock / Strike Rail`
   - `CCTV 12V DC (SAV9D / SAV18D)`
2. **`Thresholds & Inputs`:** аккордеоны по цветам клемм с живым значением АЦП рядом с каждым полем.
3. **`Alerts & Integrations`:** матрица маршрутизации, анти-спам, `Buzzer`, `MQTT / SNMP / Webhook` + кнопка **`Send Test Alert`**.
4. **`Logging & Buffer`:** `Log Interval` с динамическим калькулятором срока хранения, `Pre-Fault` триггеры, просмотр `50` дампов и экспорт `CSV`.
5. **`Network & System`:** `LAN`, `Wi-Fi`, `NTP`, `Admin/Read-Only`, `OTA`, `Encrypted JSON Backup/Restore`, `Reset Reason`.
