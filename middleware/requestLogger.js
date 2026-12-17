// Log the incoming HTTP method and path
export function requestLogger(req, _res, next) {
    
    console.log(req.method, req.path);

    next();
}
