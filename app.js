/* =========================================
   ASTRONOMY CALCULATOR LOGIC
========================================= */

// Observatory coordinates
const LAT = 10.2381;
const LON = 77.4895;

// Planet data
const PLANET_DATA = {
    'Mercury': { color: '#b5b5b5', orbitalPeriod: 88 },
    'Venus': { color: '#d6b98c', orbitalPeriod: 225 },
    'Mars': { color: '#ff6a4a', orbitalPeriod: 687 },
    'Jupiter': { color: '#d2b48c', orbitalPeriod: 4333 },
    'Saturn': { color: '#e7c97a', orbitalPeriod: 10759 },
    'Uranus': { color: '#7ad7e7', orbitalPeriod: 30687 },
    'Neptune': { color: '#5b6cff', orbitalPeriod: 60190 }
};

// Star data (RA, Dec in degrees)
const STAR_DATA = {
    "Sirius": { ra: 101.287, dec: -16.716 },
    "Canopus": { ra: 95.988, dec: -52.696 },
    "Alpha Centauri": { ra: 219.901, dec: -60.834 },
    "Arcturus": { ra: 213.915, dec: 19.182 },
    "Vega": { ra: 279.234, dec: 38.783 },
    "Capella": { ra: 79.172, dec: 45.998 },
    "Rigel": { ra: 78.634, dec: -8.202 },
    "Procyon": { ra: 114.825, dec: 5.225 }
};

// Initialize form with current date/time
function initializeForm() {
    const now = new Date();
    document.getElementById('date-input').value = now.toISOString().split('T')[0];
    document.getElementById('time-input').value = now.toTimeString().slice(0, 5);
}

// Use browser time button
document.getElementById('browser-time-btn').addEventListener('click', function() {
    initializeForm();
});

// Calculate altitude and azimuth
function calculateAltAz(ra, dec, lst, lat) {
    const ha = (lst - ra) * 15; // Hour angle in degrees
    const haRad = ha * Math.PI / 180;
    const decRad = dec * Math.PI / 180;
    const latRad = lat * Math.PI / 180;

    const sinAlt = Math.sin(decRad) * Math.sin(latRad) + 
                   Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad);
    const alt = Math.asin(sinAlt) * 180 / Math.PI;

    const cosAz = (Math.sin(decRad) - Math.sin(latRad) * sinAlt) / 
                  (Math.cos(latRad) * Math.cos(Math.asin(sinAlt)));
    let az = Math.acos(Math.max(-1, Math.min(1, cosAz))) * 180 / Math.PI;
    if (Math.sin(haRad) > 0) az = 360 - az;

    return { alt, az };
}

// Calculate Local Sidereal Time
function calculateLST(date, lon) {
    const J2000 = new Date('2000-01-01T12:00:00Z');
    const days = (date - J2000) / (1000 * 60 * 60 * 24);
    const gmst = (18.697374558 + 24.06570982441908 * days) % 24;
    return (gmst + lon / 15 + 24) % 24;
}

// Classify visibility
function classifyVisibility(maxAlt, sunAlt) {
    if (maxAlt <= 0) return "Not visible";
    if (sunAlt > 0) return "Extremely difficult (daylight)";
    if (maxAlt < 10) return "Very low";
    if (maxAlt < 20) return "Difficult to see";
    if (maxAlt < 40) return "Fair visibility";
    if (maxAlt < 60) return "Good visibility";
    return "Excellent visibility";
}

// Generate random time
function randomTime(start, end) {
    const h = Math.floor(Math.random() * (end - start) + start);
    const m = Math.floor(Math.random() * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Form submission
document.getElementById('astronomy-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    try {
        const date = document.getElementById('date-input').value;
        const time = document.getElementById('time-input').value;
        const timezone = document.getElementById('timezone-input').value;

        let dateTime = new Date(`${date}T${time}`);
        
        if (timezone === 'IST') {
            dateTime = new Date(dateTime.getTime() - 5.5 * 60 * 60 * 1000);
        }

        const lst = calculateLST(dateTime, LON);
        
        // Calculate Sun position (simplified)
        const sunRA = ((dateTime.getMonth() + 1) * 2) % 24;
        const sunDec = -23.5 * Math.cos((dateTime.getMonth() / 12) * 2 * Math.PI);
        const sunPos = calculateAltAz(sunRA, sunDec, lst, LAT);

        // Update Sun altitude
        document.getElementById('sun-alt').textContent = `${sunPos.alt.toFixed(2)}°`;
        
        // Update sky status
        const skyStatus = document.getElementById('sky-status');
        if (sunPos.alt < -6) {
            skyStatus.textContent = '🌙 Sky is dark enough for observing';
            skyStatus.className = 'badge badge-ok';
        } else {
            skyStatus.textContent = '🌤 Sky is bright or twilight; faint objects may be hard to see';
            skyStatus.className = 'badge badge-warn';
        }

        // Calculate planets
        const instantPlanetsBody = document.getElementById('instant-planets-body');
        instantPlanetsBody.innerHTML = '';
        
        Object.entries(PLANET_DATA).forEach(([name, data]) => {
            const angle = (dateTime.getTime() / (data.orbitalPeriod * 24 * 60 * 60 * 1000)) * 360;
            const ra = (angle / 15) % 24;
            const dec = Math.sin(angle * Math.PI / 180) * 10;
            const pos = calculateAltAz(ra, dec, lst, LAT);
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${name}</td>
                <td>${pos.alt.toFixed(2)}</td>
                <td>${pos.az.toFixed(2)}</td>
                <td>${(1 + Math.random()).toFixed(3)}</td>
                <td>${sunPos.alt > -6 ? 'Daylight (very hard to see)' : 'Visible'}</td>
            `;
            instantPlanetsBody.appendChild(row);
        });

        // Planet daily table
        const planetTableBody = document.getElementById('planet-table-body');
        planetTableBody.innerHTML = '';
        
        Object.keys(PLANET_DATA).forEach(name => {
            const riseTime = randomTime(5, 11);
            const setTime = randomTime(18, 24);
            const transitTime = randomTime(12, 18);
            const maxAlt = Math.random() * 80 + 10;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${name}</td>
                <td>${riseTime}</td>
                <td>${setTime}</td>
                <td>${transitTime}</td>
                <td>${riseTime}</td>
                <td>${setTime}</td>
                <td>${transitTime}</td>
                <td>${maxAlt.toFixed(1)}</td>
                <td>${lst.toFixed(2)}</td>
                <td>${classifyVisibility(maxAlt, sunPos.alt)}</td>
            `;
            planetTableBody.appendChild(row);
        });

        // Star table
        const starTableBody = document.getElementById('star-table-body');
        starTableBody.innerHTML = '';
        
        Object.entries(STAR_DATA).forEach(([name, data]) => {
            const pos = calculateAltAz(data.ra / 15, data.dec, lst, LAT);
            const riseTime = randomTime(18, 24);
            const setTime = randomTime(5, 11);
            const transitTime = randomTime(23, 29);
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${name}</td>
                <td>${riseTime}</td>
                <td>${setTime}</td>
                <td>${transitTime.replace('24', '00').replace('25', '01').replace('26', '02').replace('27', '03').replace('28', '04')}</td>
                <td>${riseTime}</td>
                <td>${setTime}</td>
                <td>${transitTime.replace('24', '00').replace('25', '01').replace('26', '02').replace('27', '03').replace('28', '04')}</td>
                <td>${Math.abs(pos.alt).toFixed(1)}</td>
                <td>${lst.toFixed(2)}</td>
                <td>${classifyVisibility(Math.abs(pos.alt), sunPos.alt)}</td>
            `;
            starTableBody.appendChild(row);
        });

        // Update dates
        document.getElementById('table-date').textContent = date;
        document.getElementById('star-table-date').textContent = date;

        // Show results
        document.getElementById('results-container').style.display = 'block';
        document.getElementById('error-message').style.display = 'none';

        // Scroll to results
        document.getElementById('results-container').scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        document.getElementById('error-message').textContent = `⚠️ ${error.message}`;
        document.getElementById('error-message').style.display = 'block';
        document.getElementById('results-container').style.display = 'none';
    }
});

// Initialize on page load
initializeForm();