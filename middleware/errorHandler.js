export function errorHandler(err, req, res, next) {

    // If a response has already started, we delegate to the next error handler
    // rather than attempting to send another response.
    if (res.headersSent) {
        return next(err);
    }

    console.error(err);

    return res.status(500).json({
        error: "Internal server error"
    });

}


/*
SELECT
    pid,
    state,
    xact_start,
    query
FROM pg_stat_activity
WHERE datname = current_database()
    AND pid <> pg_backend_pid();
*/