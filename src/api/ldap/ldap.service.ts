// import { Injectable } from "@nestjs/common";
// import { Attribute, Change, Client, SearchOptions } from "ldapts";
// import { ConfigService } from "@nestjs/config";
// import { OtpService } from "src/api/otp/otp.service";
// import { generateRandomPassword } from "src/utility/RandomPassword.util";
// import { MailService } from "../mail/mail.service";
// import { InjectRepository } from "@nestjs/typeorm";
// import { AccountEntity } from "../account/entity/account.entity";
// import { Repository } from "typeorm";

// @Injectable()
// export class LdapService {
//   private client: Client;

//   constructor(
//     private configService: ConfigService,
//     private otpService: OtpService,
//     private mailService: MailService,
//     @InjectRepository(AccountEntity)
//     private readonly accountRepository: Repository<AccountEntity>
//   ) {
//     // initialize LDAP Client
//     this.client = new Client({
//       url: this.configService.get<string>("LDAP_CLIENT_URL"),
//     });
//   }

//   async bindAdmin() {
//     try {
//       await this.client.bind(
//         `${this.configService.get<string>("LDAP_ADMIN_DN")}`,
//         `${this.configService.get<string>("LDAP_ADMIN_PASSWORD")}`
//       );
//     } catch (error) {
//       throw new Error(`Failed to bind admin: ${error.message}`);
//     }
//   }

//   public async getNextUidNumber(): Promise<number> {
//     const searchOptions: SearchOptions = {
//       scope: "sub",
//       filter: "(uidNumber=*)",
//       attributes: ["uidNumber"],
//     };

//     const { searchEntries } = await this.client.search(
//       "dc=atic,dc=idms,dc=com",
//       searchOptions
//     );
//     if (searchEntries.length === 0) {
//       return 1000; // Starting point if no users exist
//     }

//     const highestUidNumber = searchEntries
//       .map((entry) => {
//         // Handle the case where uidNumber could be a string, Buffer, or an array
//         const uidNumber = Array.isArray(entry.uidNumber)
//           ? entry.uidNumber[0]
//           : entry.uidNumber;
//         const uidNumberStr =
//           uidNumber instanceof Buffer ? uidNumber.toString() : uidNumber;
//         return parseInt(uidNumberStr, 10);
//       })
//       .reduce((max, num) => (num > max ? num : max), 0);

//     return highestUidNumber + 1;
//   }

//   async createRole(roleName: string, gidNumber: string): Promise<any> {
//     const roleDn = `cn=${roleName},ou=roles,dc=atic,dc=idms,dc=com`;
//     const roleData = {
//       cn: roleName,
//       objectClass: "posixGroup",
//       gidNumber: gidNumber,
//     };
//     try {
//       await this.bindAdmin();
//       const role = await this.client.add(roleDn, roleData);
//       return role;
//     } catch (error) {
//       throw new Error(`Failed to create role: ${error.message}`);
//     }
//   }

//   async addAdminUserToLdap(userDetails: any) {
//     try {
//       await this.bindAdmin();

//       const uidNumber = await this.getNextUidNumber();
//       const newUserDN = `uid=${uidNumber},cn=Admin Group,ou=admin,dc=atic,dc=idms,dc=com`;
//       const entry = {
//         // o: 'admin',
//         cn: `${userDetails.firstname}`,
//         sn: userDetails.lastname,
//         ou: "admin",
//         objectClass: ["inetOrgPerson", "top", "posixAccount"],
//         userPassword: userDetails.password,
//         // givenName: userDetails.firstname,
//         gidNumber: this.configService.get<string>("LDAP_ADMIN_GROUP_GID"),
//         uidNumber: uidNumber.toString(),
//         mail: userDetails.email,
//         homeDirectory: `/home/users/${uidNumber}`,
//       };
//       // console.log('entry: ', entry)
//       // console.log('newuserdn: ', newUserDN)

//       console.log(entry);
//       await this.client.add(newUserDN, entry);
//     } catch (error) {
//       console.log(error);
//       throw new Error(`Failed to add user: ${error.message}`);
//     } finally {
//       await this.client.unbind();
//     }
//   }

//   async createUserWithRole(
//     username: string,
//     roleName: string,
//     gidNumber: string,
//     email: string,
//     password: string
//   ): Promise<any> {
//     const userDn = `uid=${username},ou=users,dc=atic,dc=idms,dc=com`;
//     const roleDn = `cn=${roleName},ou=roles,dc=atic,dc=idms,dc=com`;

//     try {
//       await this.bindAdmin();
//       const uidNumber = await this.getNextUidNumber();
//       const userData = {
//         uid: username,
//         objectClass: ["inetOrgPerson", "posixAccount"],
//         gidNumber: gidNumber,
//         cn: username,
//         sn: username,
//         mail: email,
//         userPassword: password,
//         uidNumber: uidNumber.toString(),
//         homeDirectory: `/home/users/${uidNumber}`,
//       };

//       await this.client.add(userDn, userData);

//       const modification = new Attribute({
//         type: "memberUid",
//         values: [username],
//       });

//       const change = new Change({
//         operation: "add",
//         modification,
//       });

//       await this.client.modify(roleDn, [change]);
//     } catch (error) {
//       throw new Error(`Failed to create user with role: ${error.message}`);
//     }
//   }

//   async updateUserPassword(
//     username: string,
//     newPassword: string
//   ): Promise<void> {
//     const dn = `uid=${username},ou=users,dc=atic,dc=idms,dc=com`;
//     try {
//       await this.bindAdmin();

//       const modification = new Attribute({
//         type: "userPassword",
//         values: [newPassword],
//       });

//       const change = new Change({
//         operation: "replace",
//         modification: modification,
//       });

//       await this.client.modify(dn, [change]);
//     } catch (error) {
//       console.error("Error in updateUserPassword:", error);
//       throw error;
//     }
//   }

//   async authenticate(email: string, password: string): Promise<any> {
//     const user = await this.authenticateUser(email, password);

//     if (user) {
//       const account = await this.accountRepository.findOneOrFail({
//         where: { email: email },
//       });
//       const otp = this.otpService.generateOtp(email);
//       await this.mailService.sendOtp(account, otp);

//       return { message: "OTP sent to your email", email };
//     }

//     throw new Error("Invalid email or password");
//   }

//   // async authenticateUser(email: string, password: string): Promise<any> {
//   //     try {
//   //         await this.bindAdmin();

//   //         const searchOptions: SearchOptions = {
//   //             scope: 'sub',
//   //             filter: `(mail=${email})`,
//   //             attributes: ['dn', 'cn', 'mail'],
//   //         };

//   //         const { searchEntries } = await this.client.search('dc=atic,dc=idms,dc=com', searchOptions);

//   //         if (searchEntries.length === 0) {
//   //             throw new Error('User not found in LDAP');
//   //         }

//   //         const userDN = searchEntries[0].dn;

//   //         // Bind (authenticate) the user using the provided password
//   //         try {
//   //             await this.client.bind(userDN, password);
//   //         } catch (err) {
//   //             throw new Error('Invalid credentials');
//   //         }

//   //         // Unbind after successful authentication
//   //         await this.client.unbind();

//   //         // Return user details if authenticated
//   //         return { dn: userDN, cn: searchEntries[0].cn, email: searchEntries[0].mail };
//   //     } catch (error) {
//   //         throw new Error(`LDAP Authentication failed: ${error.message}`);
//   //     }
//   // }

//   async authenticateUser(email: string, password: string): Promise<any> {
//     try {
//       await this.bindAdmin();

//       const searchOptions: SearchOptions = {
//         scope: "sub",
//         filter: `(mail=${email})`,
//         attributes: ["dn", "ou", "cn", "sn", "mail", "o", "dc", "gidNumber"], // Fetch additional attributes
//       };

//       const { searchEntries } = await this.client.search(
//         "dc=atic,dc=idms,dc=com",
//         searchOptions
//       );

//       if (searchEntries.length === 0) {
//         throw new Error("User not found in LDAP");
//       }

//       const userDN = searchEntries[0].dn;

//       // Bind (authenticate) the user using the provided password
//       try {
//         await this.client.bind(userDN, password);
//       } catch (err) {
//         throw new Error("Invalid credentials");
//       }

//       // Unbind after successful authentication
//       await this.client.unbind();

//       // Return user details if authenticated
//       return {
//         dn: userDN,
//         firstname: searchEntries[0].cn,
//         lastname: searchEntries[0].sn,
//         email: searchEntries[0].mail,
//         group: searchEntries[0].o, // LDAP group
//       };
//     } catch (error) {
//       throw new Error(`LDAP Authentication failed: ${error.message}`);
//     }
//   }

//   async updateUserRoleInLdap(
//     accountName: string,
//     roleName: string,
//     gidNumber: string
//   ): Promise<void> {
//     try {
//       await this.bindAdmin();
//       const userDn = `uid=${accountName},ou=users,dc=atic,dc=idms,dc=com`;

//       const roleAttribute = new Attribute({
//         type: "description",
//         values: [roleName],
//       });

//       const gidNumberAttribute = new Attribute({
//         type: "gidNumber",
//         values: [gidNumber],
//       });

//       const roleNameChange = new Change({
//         operation: "replace",
//         modification: roleAttribute,
//       });

//       const gidNumberChange = new Change({
//         operation: "replace",
//         modification: gidNumberAttribute,
//       });

//       await this.modifyLdapEntry(userDn, [roleNameChange, gidNumberChange]);
//     } catch (error) {
//       console.error(
//         `Failed to update role in LDAP for ${accountName}: ${error.message}`
//       );
//       throw new Error("LDAP role update failed");
//     }
//   }

//   async findAccount(email: string): Promise<any> {
//     try {
//       const account = await this.accountRepository.findOneOrFail({
//         where: { email: email },
//       });
//       return account;
//     } catch (error) {
//       console.error(error.message);
//     }
//   }

//   async blockUser(id: number): Promise<any> {
//     try {
//       const account = await this.accountRepository.findOne({
//         where: { id: id },
//       });
//       account.status = "inactive";
//       await this.accountRepository.save(account);
//       return account;
//     } catch (error) {
//       console.error(error.message);
//     }
//   }

//   private async modifyLdapEntry(dn: string, change: Change[]): Promise<void> {
//     try {
//       await this.client.modify(dn, change);
//     } catch (error) {
//       console.error(`LDAP modification error for DN ${dn}: ${error.message}`);
//       throw new Error(`LDAP modification failed for DN ${dn}`);
//     }
//   }
// }
