// Table data
// export interface Table {
//     name: string;
//     position: string;
//     office: string;
//     age: string;
//     date: string;
//     salary: string;
// }

export interface Table {
    customer_id: string,
    account_name: string,
    customer_name: string,
    apo_customer: string,
    modi_customer: string,
    reported_ola: string,
    included_dsr: string,
    sales_category: string,
    seller_name: string,
    pod_pod: string,
    account_classification: string,
    ola_tracked: string,
    account_type: string,
    ola_benchmark: string,
    tts_enabled: string,
  
}

// Search Data
export interface SearchResult {
    tables: Table[];
    total: number;
}
