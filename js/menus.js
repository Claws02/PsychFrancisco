// Pause menu + Settings panel wiring. Pure DOM; gameplay hooks come in through callbacks.
import { QUALITY, saveSettings } from './settings.js';

const $ = (id) => document.getElementById(id);

export function createMenus({ settings, onSettingsChange, onResume, onRestart, onQuit, onHelp }) {
  let settingsReturnTo = null; // 'pause' | 'title' | null

  function syncSettingsUI() {
    document.querySelectorAll('#qualitySeg [data-q]').forEach((b) => {
      const on = b.dataset.q === settings.quality;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    $('musicVol').value = Math.round(settings.musicVolume * 100);
    $('sfxVol').value = Math.round(settings.sfxVolume * 100);
    $('camSens').value = Math.round(settings.cameraSensitivity * 100);
    $('musicVal').textContent = `${$('musicVol').value}%`;
    $('sfxVal').textContent = `${$('sfxVol').value}%`;
    $('camVal').textContent = `${$('camSens').value}%`;
    $('muteAll').checked = settings.muted;
    $('reduceMotion').checked = settings.reduceMotion;
    $('hapticsOn').checked = settings.haptics;
    $('invertY').checked = settings.invertY;
    const notes = {
      low: 'Low turns off shadows and effects for older phones and long battery life.',
      medium: 'Medium keeps phones at a steady frame rate.',
      high: 'High adds bloom, sharper shadows and textures. Best on laptops and recent phones. Texture detail and lamp lights update on the next load.'
    };
    $('qualityNote').textContent = notes[settings.quality] || '';
  }

  function commit() {
    saveSettings(settings);
    syncSettingsUI();
    onSettingsChange(settings);
  }

  document.querySelectorAll('#qualitySeg [data-q]').forEach((b) => {
    b.addEventListener('click', () => {
      if (!QUALITY[b.dataset.q]) return;
      settings.quality = b.dataset.q;
      commit();
    });
  });
  $('musicVol').addEventListener('input', (e) => {
    settings.musicVolume = e.target.value / 100;
    commit();
  });
  $('sfxVol').addEventListener('input', (e) => {
    settings.sfxVolume = e.target.value / 100;
    commit();
  });
  $('camSens').addEventListener('input', (e) => {
    settings.cameraSensitivity = e.target.value / 100;
    commit();
  });
  $('muteAll').addEventListener('change', (e) => {
    settings.muted = e.target.checked;
    commit();
  });
  $('reduceMotion').addEventListener('change', (e) => {
    settings.reduceMotion = e.target.checked;
    commit();
  });
  $('hapticsOn').addEventListener('change', (e) => {
    settings.haptics = e.target.checked;
    commit();
  });
  $('invertY').addEventListener('change', (e) => {
    settings.invertY = e.target.checked;
    commit();
  });

  function openSettings(from) {
    settingsReturnTo = from;
    syncSettingsUI();
    $('pauseOverlay').classList.add('hidden');
    $('settingsOverlay').classList.remove('hidden');
  }
  function closeSettings() {
    $('settingsOverlay').classList.add('hidden');
    if (settingsReturnTo === 'pause') $('pauseOverlay').classList.remove('hidden');
    settingsReturnTo = null;
  }
  $('closeSettings').onclick = closeSettings;
  $('btnTitleSettings').onclick = () => openSettings('title');
  $('btnPauseSettings').onclick = () => openSettings('pause');
  $('btnResume').onclick = () => onResume();
  $('btnPauseHelp').onclick = () => {
    $('pauseOverlay').classList.add('hidden');
    onHelp();
  };
  $('btnRestartEpisode').onclick = () => onRestart();
  $('btnQuitTitle').onclick = () => onQuit();

  syncSettingsUI();

  return {
    openPause() {
      $('pauseOverlay').classList.remove('hidden');
      $('btnResume').focus({ preventScroll: true });
    },
    closePause() {
      $('pauseOverlay').classList.add('hidden');
      $('settingsOverlay').classList.add('hidden');
      settingsReturnTo = null;
    },
    isPauseOpen: () => !$('pauseOverlay').classList.contains('hidden') || !$('settingsOverlay').classList.contains('hidden'),
    isSettingsOpen: () => !$('settingsOverlay').classList.contains('hidden'),
    closeSettings,
    openSettings,
    syncSettingsUI
  };
}
