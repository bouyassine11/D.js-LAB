// Initialize the map
const map = L.map('map').setView([31.110094, -8.37], 3);

// Add street view layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// Function to determine color based on depth
function getColor(depth) {
    if (depth > 90) return 'rgb(255,13,13)';
    if (depth > 70) return 'rgb(255,78,17)';
    if (depth > 50) return 'rgb(255,142,21)';
    if (depth > 30) return 'rgb(250,183,51)';
    if (depth > 10) return 'rgb(172,179,52)';
    return 'rgb(105,179,76)';
}

// Fetch earthquake data from USGS
async function fetchEarthquakeData() {
    try {
        // Using a sample dataset from USGS (past 30 days, magnitude 4.5+)
        const response = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_month.geojson');
        const data = await response.json();
        
        // Process the data
        const processedData = data.features
            .map(feature => {
                const props = feature.properties;
                const coords = feature.geometry.coordinates;
                
                // Convert magnitude and depth to numbers
                const magnitude = parseFloat(props.mag);
                const depth = parseFloat(coords[2]);
                
                // Filter out invalid data
                if (isNaN(magnitude) || isNaN(depth)) return null;
                
                return {
                    magnitude: magnitude,
                    depth: depth,
                    location: props.place,
                    time: new Date(props.time),
                    coordinates: [coords[1], coords[0]] // [lat, lng]
                };
            })
            .filter(item => item !== null);
        
        // Visualize the data
        visualizeEarthquakes(processedData);
        
    } catch (error) {
        console.error('Error fetching earthquake data:', error);
    }
}

// Visualize earthquakes on the map
function visualizeEarthquakes(data) {
    // Create D3 scales for circle size
    const magnitudeScale = d3.scaleLinear()
        .domain(d3.extent(data, d => d.magnitude))
        .range([5, 30]);
    
    // Create a Leaflet layer group for the earthquake markers
    const earthquakeLayer = L.layerGroup().addTo(map);
    
    // Add circle markers for each earthquake
    data.forEach(quake => {
        const circle = L.circleMarker(quake.coordinates, {
            radius: magnitudeScale(quake.magnitude),
            fillColor: getColor(quake.depth),
            color: '#000',
            weight: 1,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(earthquakeLayer);
        
        // Add popup with earthquake information
        circle.bindPopup(`
            <strong>Location:</strong> ${quake.location}<br>
            <strong>Magnitude:</strong> ${quake.magnitude}<br>
            <strong>Depth:</strong> ${quake.depth} km<br>
            <strong>Time:</strong> ${quake.time.toLocaleString()}
        `);
    });
    
    // Add legend
    addLegend();
}

// Add legend to the map
function addLegend() {
    const legend = L.control({ position: 'bottomright' });
    
    legend.onAdd = function(map) {
        const div = L.DomUtil.create('div', 'legend');
        const depths = [0, 10, 30, 50, 70, 90];
        const labels = [];
        
        // Add title
        div.innerHTML = '<strong>Depth (km)</strong><br>';
        
        // Add color boxes and labels
        for (let i = 0; i < depths.length; i++) {
            const from = depths[i];
            const to = depths[i + 1];
            
            labels.push(
                '<i style="background:' + getColor(from + 1) + '"></i> ' +
                from + (to ? '&ndash;' + to : '+') + ' km'
            );
        }
        
        div.innerHTML += labels.join('<br>');
        return div;
    };
    
    legend.addTo(map);
}

// Initialize the visualization
fetchEarthquakeData();