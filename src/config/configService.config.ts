export default () => ({
  node_env:process.env.NODE_ENV,
  port:process.env.BACKEND_PORT,
  api_secret:process.env.API_SECRET_KEY,
  frontend_base_url:process.env.FRONTEND_BASE_URL,
  OTP_expire_minutes:process.env.OTP_EXPIRE_MINUTES,
  db: {
    host: process.env.MYSQL_DB_HOST,
    port: process.env.MYSQL_DB_PORT,
    username: process.env.MYSQL_DB_USERNAME,
    password: process.env.MYSQL_DB_PASSWORD,
    name: process.env.MYSQL_DB_NAME,
  },
  ldap:{
    ldap_Server: process.env.LDAP_SERVER,
    ldap_password: process.env.LDAP_PASSWORD,
    ldapAdmin: process.env.LDAP_ADMIN,
    ldapBase: process.env.LDAP_BASE,
  },
  mail:{
    mail_id:process.env.IDMS_MAIL_ID,
    password:process.env.IDMS_MAIL_APP_PASSWORD
  },
  jwt:{
    secret:process.env.JWT_SECRET,
    encrypt_key:process.env.JWT_ENCRYPTION_KEY,
    expiresin:process.env.JWT_EXPIRES_IN,
  },
  elastic:{
    node:process.env.ELASTICSEARCH_NODE,
    username:process.env.ELASTICSEARCH_USERNAME,
    password:process.env.ELASTICSEARCH_PASSWORD,
    index: process.env.ELASTICSEARCH_INDEX
  },
  file:{
    size_limit: (parseInt(process.env.FILE_SIZE_LIMIT)) * 1024 * 1024
  },
  redis:{
    host:process.env.REDIS_HOST,
    port:process.env.REDIS_PORT
  },
  folder:{
    folder_path:process.env.FOLDERS_BASE_PATH
  },
  samba:{
    host:process.env.SAMBA_HOST,
    username:process.env.SAMBA_USER,
    password:process.env.SAMBA_PASSWORD,
    secure:process.env.SAMBA_SECURE
  },
});
