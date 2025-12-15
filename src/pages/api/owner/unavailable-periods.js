import { adminDb as db } from '../../../lib/firebase-admin';

// Helper function to format date as YYYY-MM-DD
const formatDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default async function handler(req, res) {
  if (!db) {
    return res.status(500).json({ 
      success: false, 
      error: 'Database not initialized' 
    });
  }

  if (req.method === 'POST') {
    try {
      const { vehicleId, startDate, endDate } = req.body;

      // Validate required fields
      if (!vehicleId || !startDate || !endDate) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: vehicleId, startDate, endDate'
        });
      }

      // Validate dates
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({
          success: false,
          error: 'Invalid date format'
        });
      }

      if (start >= end) {
        return res.status(400).json({
          success: false,
          error: 'Start date must be before end date'
        });
      }

      // Get the vehicle document
      const vehicleRef = db.collection('owner-cars').doc(vehicleId);
      const vehicleDoc = await vehicleRef.get();

      if (!vehicleDoc.exists) {
        return res.status(404).json({
          success: false,
          error: 'Vehicle not found'
        });
      }

      const vehicleData = vehicleDoc.data();
      const existingPeriods = vehicleData.unavailablePeriods || [];

      // Create new unavailable period object
      const newPeriod = {
        startDate: formatDateString(start),
        endDate: formatDateString(end),
        createdAt: new Date().toISOString()
      };

      // Add new period to the array
      const updatedPeriods = [...existingPeriods, newPeriod];

      // Update the vehicle document
      await vehicleRef.update({
        unavailablePeriods: updatedPeriods,
        updatedAt: new Date().toISOString()
      });

      console.log('Unavailable period added to vehicle:', vehicleId);

      return res.status(200).json({
        success: true,
        data: {
          vehicleId,
          unavailablePeriods: updatedPeriods
        }
      });

    } catch (error) {
      console.error('Error adding unavailable period:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to add unavailable period',
        details: error.message
      });
    }
  }

  if (req.method === 'GET') {
    try {
      const { vehicleId } = req.query;

      if (!vehicleId) {
        return res.status(400).json({
          success: false,
          error: 'Missing required field: vehicleId'
        });
      }

      const vehicleRef = db.collection('owner-cars').doc(vehicleId);
      const vehicleDoc = await vehicleRef.get();

      if (!vehicleDoc.exists) {
        return res.status(404).json({
          success: false,
          error: 'Vehicle not found'
        });
      }

      const vehicleData = vehicleDoc.data();
      const unavailablePeriods = vehicleData.unavailablePeriods || [];

      return res.status(200).json({
        success: true,
        data: unavailablePeriods
      });

    } catch (error) {
      console.error('Error fetching unavailable periods:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch unavailable periods',
        details: error.message
      });
    }
  }

  if (req.method === 'PUT') {
    try {
      const { vehicleId, periodIndex, startDate, endDate } = req.body;

      if (!vehicleId || periodIndex === undefined || !startDate || !endDate) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: vehicleId, periodIndex, startDate, endDate'
        });
      }

      // Validate dates
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({
          success: false,
          error: 'Invalid date format'
        });
      }

      if (start >= end) {
        return res.status(400).json({
          success: false,
          error: 'Start date must be before end date'
        });
      }

      const vehicleRef = db.collection('owner-cars').doc(vehicleId);
      const vehicleDoc = await vehicleRef.get();

      if (!vehicleDoc.exists) {
        return res.status(404).json({
          success: false,
          error: 'Vehicle not found'
        });
      }

      const vehicleData = vehicleDoc.data();
      const existingPeriods = vehicleData.unavailablePeriods || [];
      const periodIdx = parseInt(periodIndex);

      if (periodIdx < 0 || periodIdx >= existingPeriods.length) {
        return res.status(400).json({
          success: false,
          error: 'Invalid period index'
        });
      }

      // Update the period at the specified index
      const updatedPeriods = [...existingPeriods];
      updatedPeriods[periodIdx] = {
        startDate: formatDateString(start),
        endDate: formatDateString(end),
        createdAt: existingPeriods[periodIdx].createdAt, // Keep original creation date
        updatedAt: new Date().toISOString()
      };

      // Update the vehicle document
      await vehicleRef.update({
        unavailablePeriods: updatedPeriods,
        updatedAt: new Date().toISOString()
      });

      console.log('Unavailable period updated for vehicle:', vehicleId);

      return res.status(200).json({
        success: true,
        message: 'Unavailable period updated successfully',
        data: {
          vehicleId,
          unavailablePeriods: updatedPeriods
        }
      });

    } catch (error) {
      console.error('Error updating unavailable period:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to update unavailable period',
        details: error.message
      });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const { vehicleId, periodIndex } = req.query;

      if (!vehicleId || periodIndex === undefined) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: vehicleId, periodIndex'
        });
      }

      const vehicleRef = db.collection('owner-cars').doc(vehicleId);
      const vehicleDoc = await vehicleRef.get();

      if (!vehicleDoc.exists) {
        return res.status(404).json({
          success: false,
          error: 'Vehicle not found'
        });
      }

      const vehicleData = vehicleDoc.data();
      const existingPeriods = vehicleData.unavailablePeriods || [];
      const periodIdx = parseInt(periodIndex);

      if (periodIdx < 0 || periodIdx >= existingPeriods.length) {
        return res.status(400).json({
          success: false,
          error: 'Invalid period index'
        });
      }

      // Remove the period at the specified index
      const updatedPeriods = existingPeriods.filter((_, index) => index !== periodIdx);

      // Update the vehicle document
      await vehicleRef.update({
        unavailablePeriods: updatedPeriods,
        updatedAt: new Date().toISOString()
      });

      console.log('Unavailable period removed from vehicle:', vehicleId);

      return res.status(200).json({
        success: true,
        message: 'Unavailable period deleted successfully',
        data: {
          vehicleId,
          unavailablePeriods: updatedPeriods
        }
      });

    } catch (error) {
      console.error('Error deleting unavailable period:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to delete unavailable period',
        details: error.message
      });
    }
  }

  return res.status(405).json({
    success: false,
    error: 'Method not allowed'
  });
}
