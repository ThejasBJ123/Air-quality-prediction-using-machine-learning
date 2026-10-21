"""
Main Application Launcher for Hassan District Air Quality Prediction Platform
Starts FastAPI server on http://localhost:8000 using Uvicorn.
"""

import uvicorn
import webbrowser
import time
import threading

def open_browser():
    time.sleep(1.5)
    print("\n[LAUNCH] Opening Hassan Air Quality Platform in default browser: http://localhost:8000")
    webbrowser.open("http://localhost:8000")

if __name__ == "__main__":
    print("=" * 70)
    print("   HASSAN DISTRICT (KARNATAKA) AIR QUALITY PREDICTION PLATFORM")
    print("   Machine Learning & Full-Stack AI Environmental Intelligence")
    print("=" * 70)
    print(">> Initializing FastAPI server on port 8000...")
    
    # Launch browser automatically
    threading.Thread(target=open_browser, daemon=True).start()
    
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
