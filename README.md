# Stock movement predictor

Upload a CSV of daily prices and see where a trained model expects the price to move up or down.

## How it works

1. Reads date, open, high, low, close and volume
2. Adds technical indicators: RSI, MACD with its signal line, and Bollinger Bands
3. A saved scikit-learn model labels each day
4. The page shows the last 10 days and a chart

## Run it

```bash
git clone https://github.com/Shubhi-glitch/StockMovementPrediction.git
cd StockMovementPrediction/Python
pip install flask pandas ta joblib scikit-learn
python app.py
```

Open http://localhost:5000 and upload a file from `Data/`. If the model does not load, install the scikit-learn version it was saved with.

## Limits

- The training code and test accuracy are not in this repository, so treat the output as a demonstration
- Not investment advice
