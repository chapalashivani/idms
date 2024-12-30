declare const _default: () => {
    node_env: string;
    port: string;
    api_secret: string;
    frontend_base_url: string;
    db: {
        host: string;
        port: string;
        username: string;
        password: string;
        name: string;
    };
    ldap: {
        url: string;
        client_url: string;
        admin_dn: string;
        password: string;
        gid: string;
    };
    mail: {
        mail_id: string;
        password: string;
    };
    jwt: {
        secret: string;
        encrypt_key: string;
        expiresin: string;
    };
    elastic: {
        node: string;
        username: string;
        password: string;
    };
    file: {
        size_limit: string;
    };
    redis: {
        host: string;
        port: string;
    };
    folder: {
        folder_path: string;
    };
};
export default _default;
