// API endpoint for weather data from Open-Meteo
// Phuket coordinates: latitude=7.8804, longitude=98.3923

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { type = 'current' } = req.query;
    
    // Phuket coordinates
    const latitude = 7.8804;
    const longitude = 98.3923;
    const timezone = 'Asia/Bangkok';

    if (type === 'current') {
      // Current weather and 7-day forecast
      const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,relativehumidity_2m,weathercode,precipitation,windspeed_10m&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum,windspeed_10m_max&current_weather=true&timezone=${timezone}&forecast_days=7`;
      
      const forecastResponse = await fetch(forecastUrl);
      if (!forecastResponse.ok) {
        throw new Error('Failed to fetch forecast data');
      }
      const forecastData = await forecastResponse.json();

      // Water temperature (using marine API)
      const marineUrl = `https://marine-api.open-meteo.com/v1/marine?latitude=${latitude}&longitude=${longitude}&hourly=wave_height,wave_direction,wave_period,sea_surface_temperature&timezone=${timezone}&forecast_days=7`;
      
      let waterTempData = null;
      try {
        const marineResponse = await fetch(marineUrl);
        if (marineResponse.ok) {
          waterTempData = await marineResponse.json();
        }
      } catch (error) {
        console.warn('Marine API not available, using fallback data');
      }

      return res.status(200).json({
        success: true,
        data: {
          forecast: forecastData,
          marine: waterTempData,
        },
        timestamp: new Date().toISOString(),
      });
    } else if (type === 'monthly') {
      // Historical data for monthly averages
      // Get data for the past year to calculate monthly averages
      const endDate = new Date();
      const startDate = new Date();
      startDate.setFullYear(endDate.getFullYear() - 1);
      
      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      // Historical weather data
      const historicalUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${latitude}&longitude=${longitude}&start_date=${startDateStr}&end_date=${endDateStr}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=${timezone}`;
      
      const historicalResponse = await fetch(historicalUrl);
      if (!historicalResponse.ok) {
        throw new Error('Failed to fetch historical data');
      }
      const historicalData = await historicalResponse.json();

      // For water temperature, we'll use average values for Phuket
      // Typical water temperatures in Phuket by month (in Celsius)
      const waterTempByMonth = {
        1: 28, 2: 29, 3: 29, 4: 30, 5: 30, 6: 29,
        7: 29, 8: 29, 9: 29, 10: 29, 11: 29, 12: 28
      };

      // Calculate monthly averages from historical data
      const monthlyData = {};
      if (historicalData.daily) {
        const { time, temperature_2m_max, temperature_2m_min, precipitation_sum } = historicalData.daily;
        
        for (let i = 0; i < time.length; i++) {
          const date = new Date(time[i]);
          const month = date.getMonth() + 1;
          
          if (!monthlyData[month]) {
            monthlyData[month] = {
              maxTemp: [],
              minTemp: [],
              precipitation: [],
              waterTemp: waterTempByMonth[month] || 29,
            };
          }
          
          if (temperature_2m_max[i] !== null) monthlyData[month].maxTemp.push(temperature_2m_max[i]);
          if (temperature_2m_min[i] !== null) monthlyData[month].minTemp.push(temperature_2m_min[i]);
          if (precipitation_sum[i] !== null) monthlyData[month].precipitation.push(precipitation_sum[i]);
        }
      }

      // Calculate averages
      const monthlyAverages = {};
      Object.keys(monthlyData).forEach(month => {
        const data = monthlyData[month];
        monthlyAverages[month] = {
          avgMaxTemp: data.maxTemp.length > 0 
            ? (data.maxTemp.reduce((a, b) => a + b, 0) / data.maxTemp.length).toFixed(1)
            : null,
          avgMinTemp: data.minTemp.length > 0
            ? (data.minTemp.reduce((a, b) => a + b, 0) / data.minTemp.length).toFixed(1)
            : null,
          avgPrecipitation: data.precipitation.length > 0
            ? (data.precipitation.reduce((a, b) => a + b, 0) / data.precipitation.length).toFixed(1)
            : null,
          waterTemp: data.waterTemp,
        };
      });

      return res.status(200).json({
        success: true,
        data: monthlyAverages,
        timestamp: new Date().toISOString(),
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid type parameter. Use "current" or "monthly"',
      });
    }

  } catch (error) {
    console.error('❌ Error fetching weather data:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching weather data',
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
}

