// Sample dataset
const data = [12, 19, 11, 13, 14, 10, 17, 16, 18, 12, 15, 13, 19, 11, 14, 16, 20, 18, 12, 15];

// Set up dimensions and margins
const margin = { top: 20, right: 30, bottom: 30, left: 40 };
const width = 600 - margin.left - margin.right;
const height = 400 - margin.top - margin.bottom;

// Create SVG
const svg = d3.select("#boxplot")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

// Calculate box plot statistics
const sortedData = data.slice().sort(d3.ascending);
const min = d3.min(sortedData);
const max = d3.max(sortedData);
const median = d3.median(sortedData);
const q1 = d3.quantile(sortedData, 0.25); // à compléter
const q3 = d3.quantile(sortedData, 0.75); // à compléter

// Create scales
const xScale = d3.scaleBand()
    .domain(["Data"])
    .range([0, width])
    .padding(0.5);

const yScale = d3.scaleLinear()
    .domain([min - 1, max + 1]) // à compléter
    .range([height, 0]);

// Draw the box
svg.append("rect")
    .attr("x", xScale("Data"))
    .attr("y", yScale(q3))
    .attr("width", xScale.bandwidth())
    .attr("height", yScale(q1) - yScale(q3)) // à compléter
    .attr("class", "box");

// Draw the median line
svg.append("line")
    .attr("x1", xScale("Data"))
    .attr("x2", xScale("Data") + xScale.bandwidth())
    .attr("y1", yScale(median))
    .attr("y2", yScale(median))
    .attr("class", "median");

// Draw the minimum whisker
svg.append("line")
    .attr("x1", xScale("Data") + xScale.bandwidth() / 2)
    .attr("x2", xScale("Data") + xScale.bandwidth() / 2)
    .attr("y1", yScale(min))
    .attr("y2", yScale(q1))
    .attr("class", "whisker");

// Draw the maximum whisker
svg.append("line")
    .attr("x1", xScale("Data") + xScale.bandwidth() / 2)
    .attr("x2", xScale("Data") + xScale.bandwidth() / 2)
    .attr("y1", yScale(q3))
    .attr("y2", yScale(max))
    .attr("class", "whisker");

// Draw the minimum horizontal line
svg.append("line")
    .attr("x1", xScale("Data") + xScale.bandwidth() / 4)
    .attr("x2", xScale("Data") + xScale.bandwidth() * 3 / 4)
    .attr("y1", yScale(min))
    .attr("y2", yScale(min))
    .attr("class", "whisker");

// Draw the maximum horizontal line
svg.append("line")
    .attr("x1", xScale("Data") + xScale.bandwidth() / 4)
    .attr("x2", xScale("Data") + xScale.bandwidth() * 3 / 4)
    .attr("y1", yScale(max))
    .attr("y2", yScale(max))
    .attr("class", "whisker");

// Add axes
svg.append("g")
    .attr("transform", `translate(0, ${height})`)
    .call(d3.axisBottom(xScale));

svg.append("g")
    .call(d3.axisLeft(yScale));