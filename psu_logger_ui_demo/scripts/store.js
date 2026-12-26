/* ==========================================================================
   PSULogger Shared State Store (localStorage: psulogger_ui_v2)
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'psulogger_ui_v2';

  const DEFAULT_DEVICES = [
    {
      id: 'PL-NET-1.0_SN8492A1',
      modelSerial: 'PL-NET-1.0_SN8492A1',
      customName: '',
      status: 'factory', // 'factory' | 'configured' | 'alert'
      rssi: -52,
      ip: '192.168.4.1',
      firmware: 'v1.0.4',
      preset: '12V ENFORCER'
    },
    {
      id: 'PL-NET-1.0_SN8492B4',
      modelSerial: 'PL-NET-1.0_SN8492B4',
      customName: '',
      status: 'factory',
      rssi: -64,
      ip: '192.168.4.2',
      firmware: 'v1.0.4',
      preset: '12V ENFORCER'
    },
    {
      id: 'PL-NET-1.0_SN849102',
      modelSerial: 'PL-NET-1.0_SN849102',
      customName: 'Lobby_ACS_EAP5D5Q',
      status: 'configured',
      rssi: -48,
      ip: '10.14.22.41',
      firmware: 'v1.0.4',
      preset: '12V ENFORCER'
    },
    {
      id: 'PL-NET-1.0_SN8488C9',
      modelSerial: 'PL-NET-1.0_SN8488C9',
      customName: 'Gate-North_Strike',
      status: 'alert',
      rssi: -71,
      ip: '10.14.22.88',
      firmware: 'v1.0.4',
      preset: '24VAC Strike'
    }
  ];

  const DEFAULT_STATE = {
    activeUnitId: 'PL-NET-1.0_SN849102',
    devices: DEFAULT_DEVICES,
    firmwareVersion: 'v1.0.4',
    scenario: 'normal', // 'normal' | 'facp' | 'sag' | 'lastgasp'
    loggingInterval: '5m', // '1m' | '5m' | '15m' | '60m'
    maintenanceMode: false,
    alarmMuted: false,
    credentials: {
      username: 'admin',
      passwordUpdated: true
    },
    inputs: {
      pwrNominal: '12V DC',
      pwrLowCutoff: '10.8 V',
      lockMode: 'Fail-Safe', // 'Always-On' | 'Fail-Safe' | 'Fail-Secure'
      lockAutoAcDc: true,
      facpHoldOff: true,
      batChemistry: '12V SLA',
      batSohDvDt: true,
      acCtThreshold: '0.15 A',
      relayType: 'NC',
      relayEol2k2: true,
      tempHighLimit: '62 °C',
      tamperEnabled: true
    },
    alerts: {
      holdOffDelaySec: 15,
      mqttEnabled: true,
      snmpEnabled: false,
      webhookEnabled: true
    },
    mqtt: {
      host: '10.14.22.10',
      port: 8883,
      tls: true,
      username: 'psulogger_gw',
      password: '••••••••',
      topicPrefix: 'psulogger/',
      intervalSec: '60s',
      retain: true,
      lwt: true
    },
    network: {
      lanW5500: true,
      ipMode: 'DHCP',
      staticIp: '10.14.22.41',
      subnet: '255.255.255.0',
      gateway: '10.14.22.1',
      dns: '10.14.22.2',
      wifiMode: 'STA + AP',
      ssid: 'Facility_Sec_Net',
      wifiPass: '••••••••',
      wifiBackup: true,
      ntpSync: true,
      ntpServer: 'pool.ntp.org',
      timezone: 'America/New_York (EST)'
    }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...clone(DEFAULT_STATE),
        ...parsed,
        devices: Array.isArray(parsed.devices) && parsed.devices.length ? parsed.devices : clone(DEFAULT_DEVICES),
        inputs: { ...DEFAULT_STATE.inputs, ...(parsed.inputs || {}) },
        alerts: { ...DEFAULT_STATE.alerts, ...(parsed.alerts || {}) },
        mqtt: { ...DEFAULT_STATE.mqtt, ...(parsed.mqtt || {}) },
        network: { ...DEFAULT_STATE.network, ...(parsed.network || {}) },
        credentials: { ...DEFAULT_STATE.credentials, ...(parsed.credentials || {}) }
      };
    } catch (_err) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota errors in restricted contexts
    }
    return state;
  }

  function getActiveDevice(state) {
    const s = state || loadState();
    return s.devices.find((d) => d.id === s.activeUnitId) || s.devices[2] || s.devices[0];
  }

  function updateActiveDevice(patch) {
    const s = loadState();
    s.devices = s.devices.map((d) => (d.id === s.activeUnitId ? { ...d, ...patch } : d));
    return saveState(s);
  }

  function resetDemo() {
    const fresh = clone(DEFAULT_STATE);
    saveState(fresh);
    return fresh;
  }

  function getScenarioTelemetry(state) {
    const s = state || loadState();
    const device = getActiveDevice(s);
    const is24V = (device.preset || '').includes('24');
    const isAcStrike = (device.preset || '').includes('24VAC');

    const base = {
      bannerLevel: 'ok',
      bannerText: 'All 6 channels nominal',
      pwr: { value: is24V ? '24.2 V' : '13.6 V', sub: is24V ? '2.1 A · Float' : '1.8 A · Float' },
      bat: { value: is24V ? '25.8 V' : '13.4 V', sub: 'SOH 96% · 0.02 dV/dt' },
      lock: {
        value: isAcStrike ? '24.4 VAC' : (is24V ? '24.0 V' : '12.1 V'),
        sub: s.inputs.lockMode + (s.inputs.lockAutoAcDc ? ' · Auto' : '')
      },
      ac: { value: '0.48 A', sub: 'Mains Feed · Load OK' },
      relay: { value: 'CLOSED', sub: '2.2 kΩ EOL OK' },
      temp: { value: '31.4 °C', sub: 'Enclosure Closed' }
    };

    if (s.scenario === 'facp') {
      return {
        ...base,
        bannerLevel: 'warn',
        bannerText: 'FACP Fire Override · Locks Released',
        lock: { value: '0.0 V', sub: 'Hold-Off Active · Unlocked' },
        relay: { value: 'OPEN', sub: 'FACP Trip · 2.2 kΩ' }
      };
    }

    if (s.scenario === 'sag') {
      return {
        ...base,
        bannerLevel: 'danger',
        bannerText: 'AC Mains Lost · Battery Sagging',
        pwr: { value: is24V ? '21.1 V' : '11.2 V', sub: '3.4 A · Under-Volt' },
        bat: { value: is24V ? '22.4 V' : '11.5 V', sub: 'SOH 68% · -0.41 dV/dt' },
        ac: { value: '0.00 A', sub: 'No Current · AC Lost' },
        temp: { value: '38.9 °C', sub: 'Enclosure Closed' }
      };
    }

    if (s.scenario === 'lastgasp') {
      return {
        ...base,
        bannerLevel: 'danger',
        bannerText: 'Last-Gasp · Supercap Flushing LittleFS',
        pwr: { value: '4.8 V', sub: '0.0 A · Brownout' },
        bat: { value: '9.4 V', sub: 'Cutoff · Disconnected' },
        lock: { value: '0.0 V', sub: 'Fail-Safe Released' },
        ac: { value: '0.00 A', sub: 'No Current · AC Lost' },
        relay: { value: 'FAULT', sub: 'Supercap 4.1 V · Saving' },
        temp: { value: '42.1 °C', sub: 'Tamper Armed' }
      };
    }

    return base;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('app-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
    }, 2400);
  }

  function bindCommonSidebar(activePage) {
    if (location.search.includes('embed=1')) {
      document.body.classList.add('embed-phone');
    }
    const state = loadState();
    const scenarioGroup = document.getElementById('demo-scenario-group');
    if (scenarioGroup) {
      scenarioGroup.querySelectorAll('[data-scenario]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.scenario === state.scenario);
        btn.addEventListener('click', () => {
          const next = loadState();
          next.scenario = btn.dataset.scenario;
          saveState(next);
          if (typeof global.onStoreUpdate === 'function') {
            global.onStoreUpdate(next);
          } else {
            location.reload();
          }
          bindCommonSidebar(activePage);
        });
      });
    }

    const resetBtn = document.getElementById('demo-reset-btn');
    if (resetBtn && !resetBtn.dataset.bound) {
      resetBtn.dataset.bound = '1';
      resetBtn.addEventListener('click', () => {
        const fresh = resetDemo();
        showToast('Demo state reset');
        if (typeof global.onStoreUpdate === 'function') {
          global.onStoreUpdate(fresh);
          bindCommonSidebar(activePage);
        } else {
          location.href = 'index.html';
        }
      });
    }

    document.querySelectorAll('.demo-nav-link').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.page === activePage);
    });
  }

  global.PSUStore = {
    STORAGE_KEY,
    loadState,
    saveState,
    getActiveDevice,
    updateActiveDevice,
    resetDemo,
    getScenarioTelemetry,
    escapeHtml,
    showToast,
    bindCommonSidebar
  };
})(window);
