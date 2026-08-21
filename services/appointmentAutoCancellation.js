const db = require('../config/database');

/**
 * Auto-mark appointments as cancelled if customer is not checked in within 2 hours
 * This function should be called periodically (e.g., every 5 minutes)
 */
async function autoCancelPendingAppointments() {
    try {
        // Find appointments that are:
        // 1. Status is 'booked' (not yet checked in)
        // 2. Appointment time is in the past
        // 3. Current time is more than 2 hours after appointment time
        // 4. Not already auto-cancelled
        
        const query = `
            UPDATE appointments 
            SET status = 'cancelled', 
                auto_cancelled_at = NOW()
            WHERE 
                status = 'booked'
                AND checked_in_time IS NULL
                AND appt_datetime < NOW() - INTERVAL '2 hours'
                AND auto_cancelled_at IS NULL
            RETURNING id, customer_id, staff_id, appt_datetime
        `;
        
        const result = await db.query(query);
        
        if (result.rows.length > 0) {
            console.log(`✓ Auto-cancelled ${result.rows.length} appointment(s) due to no check-in within 2 hours`);
            result.rows.forEach(appt => {
                console.log(`  - Appointment ID: ${appt.id}, Customer: ${appt.customer_id}, Staff: ${appt.staff_id}`);
            });
        }
        
        return result.rows;
    } catch (error) {
        console.error('Error in autoCancelPendingAppointments:', error);
    }
}

/**
 * Start the auto cancellation job
 * Runs every 5 minutes
 */
function startAutoCancellationJob() {
    console.log('Starting appointment auto cancellation job (runs every 5 minutes)...');
    
    // Run immediately on startup
    autoCancelPendingAppointments();
    
    // Run every 5 minutes (300,000 ms)
    setInterval(autoCancelPendingAppointments, 5 * 60 * 1000);
}

module.exports = {
    autoCancelPendingAppointments,
    startAutoCancellationJob
};
