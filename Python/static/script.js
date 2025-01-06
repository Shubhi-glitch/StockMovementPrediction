document.getElementById('upload-form').addEventListener('submit', function (e) {
    e.preventDefault();

    const fileInput = document.getElementById('file');
    const formData = new FormData();
    formData.append('file', fileInput.files[0]);

    fetch('/predict', {
        method: 'POST',
        body: formData
    })
        .then(response => response.json())
        .then(data => {
            const resultsDiv = document.getElementById('results');
            const graphButton = document.getElementById('graph-button');
            const graphContainer = document.getElementById('graph-container');
            if (data.error) {
                resultsDiv.innerHTML = `<p>Error: ${data.error}</p>`;
                graphButton.style.display = 'none';
                graphContainer.style.display = 'none';
            } else {
                let predictionsHTML = `
                    <h3>Last 10 Predictions</h3>
                    <div>
                `;

                data.predicted_data.forEach((row, index) => {
                    predictionsHTML += `
                        <div>
                            <strong>Prediction #${index + 1}</strong><br>
                            <strong>Date:</strong> ${row.Date}<br>
                            <strong>Open:</strong> ${row.Open}<br>
                            <strong>High:</strong> ${row.High}<br>
                            <strong>Low:</strong> ${row.Low}<br>
                            <strong>Close:</strong> ${row.Close}<br>
                            <strong>Volume:</strong> ${row.Volume}<br>
                            <strong>Prediction:</strong> ${row.Prediction === 1 ? 'Positive' : 'Negative'}
                            <hr>
                        </div>
                    `;
                });

                predictionsHTML += `</div>`;

                resultsDiv.innerHTML = `
                    <h2>Prediction Results</h2>
                    <p>Positive Movements: ${data.result[1] || 0}</p>
                    <p>Negative Movements: ${data.result[0] || 0}</p>
                    ${predictionsHTML}
                `;

                // Enable Graph Button
                graphButton.style.display = 'block';

                // Handle Graph Button Click
                graphButton.addEventListener('click', function () {
                    graphContainer.style.display = 'block';
                    generateGraph(data.predicted_data);
                });
            }
        })
        .catch(err => console.error('Error:', err));
});

// Function to generate the graph
function generateGraph(predictedData) {
    const dates = predictedData.map(row => row.Date);
    const closePrices = predictedData.map(row => row.Close);
    const predictions = predictedData.map(row => (row.Prediction === 1 ? 'Positive' : 'Negative'));

    const ctx = document.getElementById('stock-chart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [
                {
                    label: 'Close Price',
                    data: closePrices,
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 2,
                    fill: false,
                    tension: 0.1,
                },
                {
                    label: 'Prediction',
                    data: predictions.map((p, i) => (p === 'Positive' ? closePrices[i] : null)),
                    borderColor: 'rgba(255, 99, 132, 1)',
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    borderWidth: 2,
                    pointRadius: 5,
                },
            ],
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true,
                },
            },
            scales: {
                x: {
                    display: true,
                    title: {
                        display: true,
                        text: 'Date',
                    },
                },
                y: {
                    display: true,
                    title: {
                        display: true,
                        text: 'Price',
                    },
                },
            },
        },
    });
}



