from flask import Flask, render_template, request, jsonify
import pandas as pd
from ta.momentum import RSIIndicator
from ta.trend import MACD
from ta.volatility import BollingerBands
import joblib

# Initialize Flask app
app = Flask(__name__)

# Load pre-trained model
model = joblib.load('./model/stock_movement_model.pkl')

# Function to preprocess data and add technical indicators
def preprocess_data(file):
    df = pd.read_csv(file)
    df['Date'] = pd.to_datetime(df['Date'])
    df = df.sort_values('Date')

    # Add Technical Indicators
    df['RSI'] = RSIIndicator(df['Close']).rsi()
    macd = MACD(df['Close'])
    df['MACD'] = macd.macd()
    df['MACD_Signal'] = macd.macd_signal()
    bb = BollingerBands(df['Close'])
    df['BB_High'] = bb.bollinger_hband()
    df['BB_Low'] = bb.bollinger_lband()

    # Drop rows with missing values
    df = df.dropna()

    # Features for prediction
    features = df[['Open', 'High', 'Low', 'Close', 'Volume', 'RSI', 'MACD', 'MACD_Signal', 'BB_High', 'BB_Low']]
    return df, features

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'})
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'})
    
    try:
        # Preprocess data
        df, features = preprocess_data(file)

        # Make predictions
        predictions = model.predict(features)
        df['Prediction'] = predictions

        # Count predictions
        result = df['Prediction'].value_counts().to_dict()

        # Return processed data and predictions
        return jsonify({
            'success': True,
            'result': result,
            'predicted_data': df.tail(10).to_dict(orient='records')  # Return last 10 rows
        })
    except Exception as e:
        return jsonify({'error': str(e)})

if __name__ == '__main__':
    app.run()
