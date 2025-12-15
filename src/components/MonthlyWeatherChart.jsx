'use client';

import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import styles from './MonthlyWeatherChart.module.css';

const monthNamesShort = {
  ru: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
};

const monthNamesFull = {
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
};

export default function MonthlyWeatherChart({ monthlyData, language = 'ru' }) {
  const chartData = useMemo(() => {
    if (!monthlyData) return [];

    // Ensure we have data for all 12 months
    const allMonths = Array.from({ length: 12 }, (_, i) => i + 1);
    
    return allMonths.map((month) => {
      const data = monthlyData[month] || {};
      const monthIndex = month - 1;
      return {
        month: monthNamesShort[language][monthIndex],
        monthFull: monthNamesFull[language][monthIndex],
        monthIndex: monthIndex,
        maxTemp: data.avgMaxTemp ? parseFloat(data.avgMaxTemp) : null,
        minTemp: data.avgMinTemp ? parseFloat(data.avgMinTemp) : null,
        waterTemp: data.waterTemp ? parseFloat(data.waterTemp) : null,
        precipitation: data.avgPrecipitation ? parseFloat(data.avgPrecipitation) : null,
      };
    });
  }, [monthlyData, language]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      // Find full month name from chartData
      const dataPoint = chartData.find(d => d.month === label);
      const monthFullName = dataPoint?.monthFull || label;
      
      return (
        <div className={styles.tooltip}>
          <div className={styles.tooltipHeader}>{monthFullName}</div>
          {payload.map((entry, index) => (
            <div key={index} className={styles.tooltipItem}>
              <span 
                className={styles.tooltipDot} 
                style={{ backgroundColor: entry.color }}
              />
              <span className={styles.tooltipLabel}>{entry.name}:</span>
              <span className={styles.tooltipValue}>
                {entry.value !== null && entry.value !== undefined 
                  ? `${entry.value.toFixed(entry.dataKey === 'precipitation' ? 1 : 1)}${entry.dataKey === 'precipitation' ? 'mm' : '°C'}`
                  : '—'
                }
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload, chartType }) => {
    // For air temperature chart, use specific colors
    const getLegendColor = (entry) => {
      if (chartType === 'airTemp') {
        // Check by dataKey first, then by value text
        if (entry.dataKey === 'maxTemp') {
          return '#ef4444';
        }
        if (entry.dataKey === 'minTemp') {
          return '#3b82f6';
        }
        // Fallback: check by value text
        const value = entry.value || '';
        if (value.includes('Макс') || value.includes('Max')) {
          return '#ef4444';
        }
        if (value.includes('Мин') || value.includes('Min')) {
          return '#3b82f6';
        }
      }
      // For other charts, use the color from entry or fallback
      return entry.color || '#6b7280';
    };

    return (
      <div className={styles.legend}>
        {payload.map((entry, index) => (
          <div key={index} className={styles.legendItem}>
            <span 
              className={styles.legendDot} 
              style={{ backgroundColor: getLegendColor(entry) }}
            />
            <span className={styles.legendText}>{entry.value}</span>
          </div>
        ))}
      </div>
    );
  };

  if (!monthlyData || chartData.length === 0) {
    return null;
  }

  return (
    <div className={styles.chartsContainer}>
      {/* Temperature Chart - Air (Min & Max) */}
      <div className={styles.chartWrapper}>
        <h3 className={styles.chartTitle}>
          {language === 'ru' ? 'Температура воздуха' : 'Air Temperature'}
        </h3>
        <div className={styles.chartContainer}>
          <div className={styles.chartScrollWrapper}>
            <ResponsiveContainer width="100%" height={350} className={styles.chartResponsive}>
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 5, left: 5, bottom: 50 }}
              className={styles.airTempChart}
            >
              <defs>
                <linearGradient id="colorMaxTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.4}/>
                </linearGradient>
                <linearGradient id="colorMinTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.4}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
              <XAxis 
                dataKey="month" 
                stroke="#6b7280"
                fontSize={12}
                tick={{ fill: '#6b7280' }}
                interval={0}
                className={styles.xAxis}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={12}
                tick={{ fill: '#6b7280' }}
                className={styles.yAxis}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend content={(props) => <CustomLegend {...props} chartType="airTemp" />} />
              
              <Bar
                dataKey="maxTemp"
                name={language === 'ru' ? 'Макс. температура' : 'Max Temperature'}
                fill="url(#colorMaxTemp)"
                radius={[8, 8, 0, 0]}
                stroke="#dc2626"
                strokeWidth={1}
              />
              <Bar
                dataKey="minTemp"
                name={language === 'ru' ? 'Мин. температура' : 'Min Temperature'}
                fill="url(#colorMinTemp)"
                radius={[8, 8, 0, 0]}
                stroke="#2563eb"
                strokeWidth={1}
              />
            </BarChart>
          </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Water Temperature Chart */}
      <div className={styles.chartWrapper}>
        <h3 className={styles.chartTitle}>
          {language === 'ru' ? 'Температура воды' : 'Water Temperature'}
        </h3>
        <div className={styles.chartContainer}>
          <div className={styles.chartScrollWrapper}>
            <ResponsiveContainer width="100%" height={350} className={styles.chartResponsive}>
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 5, left: 5, bottom: 50 }}
              className={styles.waterTempChart}
            >
              <defs>
                <linearGradient id="colorWaterTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.4}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
              <XAxis 
                dataKey="month" 
                stroke="#6b7280"
                fontSize={12}
                tick={{ fill: '#6b7280' }}
                interval={0}
                className={styles.xAxis}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={12}
                tick={{ fill: '#6b7280' }}
                className={styles.yAxis}
              />
              <Tooltip 
                content={<CustomTooltip />}
                formatter={(value) => {
                  if (value === null || value === undefined) return '—';
                  return `${value.toFixed(1)}°C`;
                }}
              />
              <Legend content={<CustomLegend />} />
              
              <Bar
                dataKey="waterTemp"
                name={language === 'ru' ? 'Температура воды' : 'Water Temperature'}
                fill="url(#colorWaterTemp)"
                radius={[8, 8, 0, 0]}
                stroke="#0d9488"
                strokeWidth={1}
              />
            </BarChart>
          </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Precipitation Chart */}
      <div className={styles.chartWrapper}>
        <h3 className={styles.chartTitle}>
          {language === 'ru' ? 'Осадки' : 'Precipitation'}
        </h3>
        <div className={styles.chartContainer}>
          <div className={styles.chartScrollWrapper}>
            <ResponsiveContainer width="100%" height={350} className={styles.chartResponsive}>
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 5, left: 5, bottom: 50 }}
              className={styles.precipitationChart}
            >
              <defs>
                <linearGradient id="colorPrecipitation" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
              <XAxis 
                dataKey="month" 
                stroke="#6b7280"
                fontSize={12}
                tick={{ fill: '#6b7280' }}
                interval={0}
                className={styles.xAxis}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={12}
                tick={{ fill: '#6b7280' }}
                className={styles.yAxis}
              />
              <Tooltip 
                content={<CustomTooltip />}
                formatter={(value) => {
                  if (value === null || value === undefined) return '—';
                  return `${value.toFixed(1)}mm`;
                }}
              />
              <Legend content={<CustomLegend />} />
              
              <Bar
                dataKey="precipitation"
                name={language === 'ru' ? 'Осадки' : 'Precipitation'}
                fill="url(#colorPrecipitation)"
                radius={[8, 8, 0, 0]}
                stroke="#7c3aed"
                strokeWidth={1}
              />
            </BarChart>
          </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
