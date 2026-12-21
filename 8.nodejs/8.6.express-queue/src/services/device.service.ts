import { Request } from 'express';
import { UAParser } from 'ua-parser-js';

export const deviceService = {
    parseFromUserAgent(userAgent: string) {
        const parser = new UAParser(userAgent);
        const result = parser.getResult();
        return result;
    },
    getOsName(userAgent: string) {
        return this.parseFromUserAgent(userAgent).os.name;
    },

    getBrowserName(userAgent: string) {
        return this.parseFromUserAgent(userAgent).browser.name;
    },

    getIp(req: Request) {
        const forwarded = req.get('x-forwarded-for');
        const ip = forwarded ? forwarded.split(',').at(0)?.trim() : req.socket.remoteAddress;
        return ip;
    }
}