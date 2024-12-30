export declare class SubClaimDto {
    sub_claim_number: string;
    claimant_name: string;
}
export declare class FolderDTO {
    claim_number: string;
    claimant_name: string;
    sub_claim_count: number;
    department: string;
    sub_claim: SubClaimDto[];
}
