export declare class ConfiggService {
    private documentConfigurations;
    constructor();
    loadData(): Promise<void>;
    getCollectionName(docName: string): string;
}
