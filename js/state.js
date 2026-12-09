export let data = null;
export let currentTab = 'home';
export let saveTimer = 0;
export let audioContext = null;
export let lastFrame = Date.now();
export let tapLocked = false;

export function setData(nextData) { data = nextData; }
export function setCurrentTab(tab) { currentTab = tab; }
export function setSaveTimer(timer) { saveTimer = timer; }
export function setAudioContext(context) { audioContext = context; }
export function setLastFrame(time) { lastFrame = time; }
export function setTapLocked(value) { tapLocked = value; }
