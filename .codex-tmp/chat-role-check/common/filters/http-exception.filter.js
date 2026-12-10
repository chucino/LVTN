var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var HttpExceptionFilter_1;
import { Catch, HttpException, HttpStatus, Logger, } from '@nestjs/common';
let HttpExceptionFilter = HttpExceptionFilter_1 = class HttpExceptionFilter {
    logger = new Logger(HttpExceptionFilter_1.name);
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const status = exception instanceof HttpException
            ? exception.getStatus()
            : HttpStatus.INTERNAL_SERVER_ERROR;
        const exceptionResponse = exception instanceof HttpException ? exception.getResponse() : null;
        let message = 'Đã xảy ra lỗi nội bộ hệ thống';
        const responseDetails = {};
        if (typeof exceptionResponse === 'string') {
            message = exceptionResponse;
        }
        else if (typeof exceptionResponse === 'object' &&
            exceptionResponse !== null &&
            'message' in exceptionResponse) {
            const responseObject = exceptionResponse;
            const responseMessage = responseObject.message;
            if (typeof responseMessage === 'string') {
                message = responseMessage;
            }
            else if (Array.isArray(responseMessage) &&
                responseMessage.every((item) => typeof item === 'string')) {
                message = responseMessage;
            }
            for (const key of ['issues', 'warnings', 'readiness']) {
                if (key in exceptionResponse) {
                    responseDetails[key] = responseObject[key];
                }
            }
        }
        else if (exception instanceof Error) {
            message = exception.message;
        }
        if (status >= 500) {
            this.logger.error(`[${request.method}] ${request.url} - Error: ${exception instanceof Error ? exception.stack : JSON.stringify(exception)}`);
        }
        response.status(status).json({
            ...responseDetails,
            success: false,
            statusCode: status,
            message,
            timestamp: new Date().toISOString(),
            path: request.url,
        });
    }
};
HttpExceptionFilter = HttpExceptionFilter_1 = __decorate([
    Catch()
], HttpExceptionFilter);
export { HttpExceptionFilter };
//# sourceMappingURL=http-exception.filter.js.map