// DOM Elements
const hoursDisplay = document.getElementById('hours');
const minutesDisplay = document.getElementById('minutes');
const secondsDisplay = document.getElementById('seconds');
const ampmDisplay = document.getElementById('ampm');
const alarmTimeInput = document.getElementById('alarm-time-input');
const setAlarmBtn = document.getElementById('set-alarm-btn');
const alarmList = document.getElementById('alarm-list');
const alarmModal = document.getElementById('alarm-modal');
const modalTimeDisplay = document.getElementById('alarm-modal-time');
const stopAlarmBtn = document.getElementById('stop-alarm-btn');

// State
let alarms = [];
let audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'); // Free alarm sound
audio.loop = true;

// Initialize Clock
function updateClock() {
    const now = new Date();
    let h = now.getHours();
    let m = now.getMinutes();
    let s = now.getSeconds();
    const ampm = h >= 12 ? 'PM' : 'AM';

    // 12-hour format
    h = h % 12;
    h = h ? h : 12; // the hour '0' should be '12'

    // Add leading zeros
    h = h < 10 ? '0' + h : h;
    m = m < 10 ? '0' + m : m;
    s = s < 10 ? '0' + s : s;

    // Update DOM
    hoursDisplay.textContent = h;
    minutesDisplay.textContent = m;
    secondsDisplay.textContent = s;
    ampmDisplay.textContent = ampm;

    // Check Alarms
    checkAlarms(now.getHours(), now.getMinutes(), now.getSeconds());
}

setInterval(updateClock, 1000);
updateClock(); // Initial call

// Set Alarm
setAlarmBtn.addEventListener('click', () => {
    const timeValue = alarmTimeInput.value;
    if (!timeValue) return;

    // Check if alarm already exists
    if (alarms.includes(timeValue)) {
        alert('이미 설정된 알람 시간입니다.');
        return;
    }

    alarms.push(timeValue);
    // Sort alarms
    alarms.sort();
    
    renderAlarms();
    alarmTimeInput.value = '';
});

// Render Alarms
function renderAlarms() {
    alarmList.innerHTML = '';
    
    if(alarms.length === 0) {
        alarmList.innerHTML = '<li style="text-align:center; color: var(--text-muted); padding: 10px;">설정된 알람이 없습니다.</li>';
        return;
    }

    alarms.forEach((time, index) => {
        const li = document.createElement('li');
        li.className = 'alarm-item';
        
        // Format time for display (convert 24h to 12h)
        const [h, m] = time.split(':');
        const hourNum = parseInt(h, 10);
        const ampm = hourNum >= 12 ? 'PM' : 'AM';
        const displayHour = hourNum % 12 || 12;
        const formattedTime = `${displayHour < 10 ? '0'+displayHour : displayHour}:${m} ${ampm}`;

        li.innerHTML = `
            <span class="time">${formattedTime}</span>
            <button class="delete-btn" onclick="deleteAlarm(${index})" title="알람 삭제">✕</button>
        `;
        alarmList.appendChild(li);
    });
}

// Delete Alarm
window.deleteAlarm = function(index) {
    alarms.splice(index, 1);
    renderAlarms();
}

// Check Alarms
function checkAlarms(h, m, s) {
    if (s !== 0) return; // Only check exactly at 00 seconds

    const current24h = `${h < 10 ? '0'+h : h}:${m < 10 ? '0'+m : m}`;
    
    if (alarms.includes(current24h)) {
        triggerAlarm(current24h);
    }
}

// Trigger Alarm
function triggerAlarm(timeString) {
    const [h, m] = timeString.split(':');
    const hourNum = parseInt(h, 10);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum % 12 || 12;
    
    modalTimeDisplay.textContent = `${displayHour < 10 ? '0'+displayHour : displayHour}:${m} ${ampm}`;
    
    alarmModal.classList.remove('hidden');
    audio.play().catch(e => console.log('Audio playback failed: user interaction required', e));
}

// Stop Alarm
stopAlarmBtn.addEventListener('click', () => {
    audio.pause();
    audio.currentTime = 0;
    alarmModal.classList.add('hidden');
});

// Initial render
renderAlarms();
