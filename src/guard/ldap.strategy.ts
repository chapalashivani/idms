// import { PassportStrategy } from "@nestjs/passport";
// import { Injectable, UnauthorizedException } from "@nestjs/common";
// import { Strategy } from 'passport-local';
// import { LdapService } from "../ldap/ldap.service";

// @Injectable()
// export class LdapStrategy extends PassportStrategy(Strategy){

//     constructor( private readonly ldapService: LdapService ){
//         super({ usernameField: 'email' });
//     }

//     async validate( email: string, password: string ):Promise<any>{

//         const user = await this.ldapService.authenticateUser(email, password);
//         if(!user){
//             throw new UnauthorizedException('Invalid email or password');
//         }

//         return user;
//     }
// }