import { Injectable } from "@nestjs/common";
import { Client, SearchOptions } from "ldapts";
import { ConfigService } from "@nestjs/config";
import { OtpService } from "src/api/otp/otp.service";


@Injectable()
export class LdapService {

    private client: Client;

    constructor(
        private configService: ConfigService,
        private otpService: OtpService
    ){
        
        // initialize LDAP Client
        this.client = new Client({
            url: this.configService.get<string>('LDAP_CLIENT_URL')
        })
    }

    async bindAdmin(){

        try{

            await this.client.bind(
                `${this.configService.get<string>('LDAP_ADMIN_DN')}`,
                `${this.configService.get<string>('LDAP_ADMIN_PASSWORD')}`
            );

        }catch(error){
            throw new Error(`Failed to bind admin: ${ error.message }`);
        }
    }

    public async getNextUidNumber(): Promise<number> {
        const searchOptions: SearchOptions = {
            scope: 'sub',
            filter: '(uidNumber=*)',
            attributes: ['uidNumber']
        };
    
        const { searchEntries } = await this.client.search('dc=atic,dc=idms,dc=com', searchOptions);
        if (searchEntries.length === 0) {
            return 1000; // Starting point if no users exist
        }
    
        const highestUidNumber = searchEntries
            .map(entry => {
                // Handle the case where uidNumber could be a string, Buffer, or an array
                const uidNumber = Array.isArray(entry.uidNumber) ? entry.uidNumber[0] : entry.uidNumber;
                const uidNumberStr = uidNumber instanceof Buffer ? uidNumber.toString() : uidNumber;
                return parseInt(uidNumberStr, 10);
            })
            .reduce((max, num) => num > max ? num : max, 0);
    
        return highestUidNumber + 1;
    }

    async addAdminUserToLdap( userDetails: any ){

        try{

            await this.bindAdmin();

            const uidNumber = await this.getNextUidNumber();
            console.log('uidNumber: ', uidNumber)
            const newUserDN = `uid=${uidNumber},cn=Admin Group,ou=admin,dc=atic,dc=idms,dc=com`;
            const entry = {
                // o: 'admin',
                cn: `${userDetails.firstname}`,
                sn: userDetails.lastname,
                ou: 'admin',
                objectClass: ['inetOrgPerson', 'top', 'posixAccount'],
                userPassword: userDetails.password,
                // givenName: userDetails.firstname,
                gidNumber: this.configService.get<string>('LDAP_ADMIN_GROUP_GID'),
                uidNumber: uidNumber.toString(),
                mail: userDetails.email,
                homeDirectory: `/home/users/${uidNumber}`
            };
            // console.log('entry: ', entry)
            // console.log('newuserdn: ', newUserDN)

            console.log(entry)
            await this.client.add(newUserDN, entry);

        }catch(error){
            console.log(error)
            throw new Error(`Failed to add user: ${error.message}`);
        }finally{
            await this.client.unbind();
        }
    }

    async authenticate( email: string, password: string ): Promise<any>{

        const user = await this.authenticateUser( email, password );

        if(user){
            const otp = this.otpService.generateOtp(email);
            await this.otpService.sendOtp(email, otp);

            return { message: 'OTP sent to your email', email }
        }

        throw new Error('Invalid email or password')
    }

    // async authenticateUser(email: string, password: string): Promise<any> {
    //     try {
    //         await this.bindAdmin();
    
    //         const searchOptions: SearchOptions = {
    //             scope: 'sub',
    //             filter: `(mail=${email})`,
    //             attributes: ['dn', 'cn', 'mail'],
    //         };
    
    //         const { searchEntries } = await this.client.search('dc=atic,dc=idms,dc=com', searchOptions);
    
    //         if (searchEntries.length === 0) {
    //             throw new Error('User not found in LDAP');
    //         }
    
    //         const userDN = searchEntries[0].dn;
    
    //         // Bind (authenticate) the user using the provided password
    //         try {
    //             await this.client.bind(userDN, password);
    //         } catch (err) {
    //             throw new Error('Invalid credentials');
    //         }
    
    //         // Unbind after successful authentication
    //         await this.client.unbind();
    
    //         // Return user details if authenticated
    //         return { dn: userDN, cn: searchEntries[0].cn, email: searchEntries[0].mail };
    //     } catch (error) {
    //         throw new Error(`LDAP Authentication failed: ${error.message}`);
    //     }
    // }

    async authenticateUser(email: string, password: string): Promise<any> {

        try {

            await this.bindAdmin();
    
            const searchOptions: SearchOptions = {
                scope: 'sub',
                filter: `(mail=${email})`,
                attributes: ['dn', 'ou', 'cn', 'sn', 'mail', 'o', 'dc', 'gidNumber'], // Fetch additional attributes
            };
    
            const { searchEntries } = await this.client.search('dc=atic,dc=idms,dc=com', searchOptions);
    
            if (searchEntries.length === 0) {
                throw new Error('User not found in LDAP');
            }
    
            const userDN = searchEntries[0].dn;
            console.log(searchEntries)
    
            // Bind (authenticate) the user using the provided password
            try {
                await this.client.bind( userDN, password );
            } catch (err) {
                throw new Error('Invalid credentials');
            }
    
            // Unbind after successful authentication
            await this.client.unbind();
    
            // Return user details if authenticated
            return {
                dn: userDN,
                firstname: searchEntries[0].cn,
                lastname: searchEntries[0].sn,
                email: searchEntries[0].mail,
                group: searchEntries[0].o, // LDAP group
            };

        } catch (error) {

            throw new Error(`LDAP Authentication failed: ${error.message}`);

        }
    }  
        

}