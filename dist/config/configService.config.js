"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = () => ({
    node_env: process.env.NODE_ENV,
    port: process.env.BACKEND_PORT,
    api_secret: process.env.API_SECRET_KEY,
    frontend_base_url: process.env.FRONTEND_BASE_URL,
    db: {
        host: process.env.MYSQL_DB_HOST,
        port: process.env.MYSQL_DB_PORT,
        username: process.env.MYSQL_DB_USERNAME,
        password: process.env.MYSQL_DB_PASSWORD,
        name: process.env.MYSQL_DB_NAME,
    },
    ldap: {
        url: process.env.LDAP_URL,
        client_url: process.env.LDAP_CLIENT_URL,
        admin_dn: process.env.LDAP_ADMIN_DN,
        password: process.env.LDAP_ADMIN_PASSWORD,
        gid: process.env.LDAP_ADMIN_GROUP_GID
    },
    mail: {
        mail_id: process.env.IDMS_MAIL_ID,
        password: process.env.IDMS_MAIL_APP_PASSWORD
    },
    jwt: {
        secret: process.env.JWT_SECRET,
        encrypt_key: process.env.JWT_ENCRYPTION_KEY,
        expiresin: process.env.JWT_EXPIRES_IN
    },
    elastic: {
        node: process.env.ELASTICSEARCH_NODE,
        username: process.env.ELASTICSEARCH_USERNAME,
        password: process.env.ELASTICSEARCH_PASSWORD
    },
    file: {
        size_limit: process.env.FILE_SIZE_LIMIT
    },
    redis: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT
    },
    folder: {
        folder_path: process.env.FOLDERS_BASE_PATH
    }
});
//# sourceMappingURL=configService.config.js.map