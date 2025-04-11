import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
  } from '@nestjs/common';
  import { Observable } from 'rxjs';
  import { LoggerService } from './logger.service';
  
  // Safe serializer to avoid circular reference errors
  function safeStringify(obj: any) {
    const seen = new WeakSet();
    return JSON.stringify(obj, (key, value) => {
      if (typeof value === 'object' && value !== null) {
        if (seen.has(value)) return '[Circular]';
        seen.add(value);
      }
      return value;
    });
  }
  
  @Injectable()
  export class LoggingInterceptor implements NestInterceptor {
    constructor(private readonly logger: LoggerService) {}
  
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
      const req = context.switchToHttp().getRequest();
  
      const { method, url, body, params, query } = req;
  
      const requestPayload = {
        method,
        url,
        body,
        params,
        query,
      };
  
      this.logger.log(`Incoming Request: ${safeStringify(requestPayload)}`);
  
      return next.handle(); // no response logging
    }
  }
  