import { MenuItem } from './menu.model';

export const MENU: MenuItem[] = [
    // {
    //     id: 1,
    //     label: 'MENUITEMS.MENU.TEXT',
    //     isTitle: true
    // },
    {
        id: 100,
        label: 'MENUITEMS.DASHBOARDS.TEXT',
        icon: 'bx-home',
        link: '/',
        // subItems: [
        //     {
        //         id: 3,
        //         label: 'MENUITEMS.DASHBOARDS.LIST.DEFAULT',
        //         link: '/',
        //         parentId: 2
        //     }            
        // ]
    },
    // {
    //     id: 8,
    //     isLayout: true
    // },
    // {
    //     id: 9,
    //     label: 'MENUITEMS.APPS.TEXT',
    //     isTitle: true
    // },
    {
        id: 102,
        label: 'MENUITEMS.MRP.TEXT',
        icon: 'icon-mrp',
        link: '/mrp',
    }, 
    {
        id: 103,
        label: 'MENUITEMS.DP.TEXT',
        icon: 'icon-dp',
        link: '/dp',
    },
    // {
    //     id: 11,
    //     label: 'MENUITEMS.CUSTOMER.TEXT',
    //     icon: 'bx-task',
    //     link: '/customer',
    // },
    // {
    //     id: 11,
    //     label: 'MENUITEMS.PRODUCT.TEXT',
    //     icon: 'bx-task',
    //     link: '/product',
    // }, 
    // {
    //     id: 11,
    //     label: 'MENUITEMS.ADMIN.TEXT',
    //     icon: 'bx-task',
    //     link: '/admin',
    // },
    {
        id: 101,
        label: 'MENUITEMS.BHP.TEXT',
        icon: 'icon-bhp',
        link: '/bhp',
    },
    {
        id: 104,
        label: 'MENUITEMS.EVENT.TEXT',
        icon: 'icon-event_calendar',
        link: '/eventsummary',
        subItems: [
            {
                id: 104,
                label: 'Event Calendar Original',
                icon: 'icon-event_calendar',
                link: '/eventsummary',
            },
            {
                id: 125,
                label: 'Event Calendar Historical',
                icon: 'icon-event_calendar',
                link: '/eventhistorysummary',
            }
        ]
    },
    {
        id: 105,
        label: 'MENUITEMS.BUDGET.TEXT',
        icon: 'icon-budget_signoff',
        link: '/budgetsignoff',
        subItems: [
            {
                id: 105,
                label: 'MENUITEMS.BUDGET.TEXT',
                icon: 'icon-budget_signoff',
                link: '/budgetsignoff',
            },
            {
                id: 110,
                label: 'Promo Quantity Grid',
                icon: 'icon-budget_signoff',
                link: '/promoqtygrid',
            },
            {
                id: 108,
                label: 'Promo Upload',
                icon: 'icon-budget_signoff',
                link: '/promoqtyupload',
            },
            {
                id: 109,
                label: 'Quantity Upload',
                icon: 'icon-budget_signoff',
                link: '/qtyupload',
            },
            {
                id: 129,
                label: 'Budget Transfer',
                icon: 'icon-budget_signoff',
                link: '/budget-transfer',
            },
        ]
    },
    {
        id: 126,
        label: 'Budget Status',
        icon: 'icon-budget_signoff',
        link: '/budget-status',
    },
    {//for Sol mgmt
        id: 116,
        label: 'MENUITEMS.SOL.TEXT',
        icon: 'icon-sol_check',
        link: '/solupload',
        subItems: [           
            {
                id: 118,
                label: 'TTS final file',
                icon: 'icon-budget_signoff',
                link: '/ttsfinalfile',
            },
            {
                id: 115,
                label: 'SOL Upload',
                icon: 'icon-budget_signoff',
                link: '/solupload',
            },
            {
                id: 116,
                label: 'SOL final file',
                icon: 'icon-budget_signoff',
                link: '/solfinalfile',
            },
            {
                id: 128,
                label: 'SOL Release Summary',
                icon: 'icon-budget_signoff',
                link: '/SolPlannedVsActuals',
            },
            {
                id: 130,
                label: 'Account Comms',
                icon: 'icon-budget_signoff',
                link: '/solaccountcomms',
            },
             {
                id: 137,
                label: 'SOL Regular',
                icon: 'icon-budget_signoff',
                link: '/solfinalregular',
            }
        ]
    },

    {//for Sol mgmt
        id: 120,
        label: 'Mid Month',
        icon: 'icon-mid_month_4',
        link: '/solupload',
        subItems: [           
            {
                id: 119,
                label: 'CV Revision',
                icon: 'icon-budget_signoff',
                link: '/cvrevision',
            },
            {
                id: 107,
                label: 'Budget Revision',
                icon: 'icon-budget_signoff',
                link: '/budgetrevision',
            },
            {
                id: 111,
                label: 'Promo qty grid Mid Month',
                icon: 'icon-budget_signoff',
                link: '/midmonthquantity',
            },
            {
                id: 127,
                label: 'New Promo Upload- Mid month',
                icon: 'icon-budget_signoff',
                link: '/newpromoqtyupload',
            },            
            // {
            //     id: 111,
            //     label: 'Promo Upload Mid Month',
            //     icon: 'icon-budget_signoff',
            //     link: '/mid-month-promo-upload',
            // },
            {
                id: 112,
                label: 'Mid month promo',
                icon: 'icon-budget_signoff',
                link: '/midmonthpromo',
            },
            {
                id: 121,
                label: 'TTS Final File-Mid Month',
                icon: 'icon-budget_signoff',
                link: '/ttsfinalfilemidmonth',
            },
            {
                id: 122,
                label: 'SOL Upload back - Mid Month ',
                icon: 'icon-budget_signoff',
                link: '/soluploadbackmidmonth',
            },
            {
                id: 123,
                label: 'SOL File - Mid Month ',
                icon: 'icon-budget_signoff',
                link: '/finalsolfile',
            },
           
            
            // URL's match
            // finalsolfile,
            // solfinalfilemidmonth,
            // soluploadmidmonth,
            // promoquantitygirdmidmonth,
        ]
    },
    {
        id: 124,
        label: 'SOL (Reg + Mid)',
      //  label: 'SOL (Regular + Midmonth)',
        icon: 'icon-sol_checks',
        link: '/solfinalregularmidmonth',
    },
     {
        id: 131,
        label: 'Admin',
        icon: 'icon-admin',
        link: '/users',
        subItems: [           
            {
                id: 132,
                label: 'User Status',
                icon: 'icon-budget_signoff',
                link: '/users',
            },
            {
                id: 133,
                label: 'Update User',
                icon: 'icon-budget_signoff',
                link: '/update-users',
            },
             {
                id: 134,
                label: 'Status Log',
                icon: 'icon-budget_signoff',
                link: '/status-log',
            },
            {
                id: 136,
                label: 'Account',
                icon: 'icon-budget_signoff',
                link: '/account',
            },
          
        ]
    },
    // {
    //     id: 11,
    //     label: 'MENUITEMS.CPMAPING.TEXT',
    //     icon: 'bx-task',
    //     link: '/cpmaping',
    // },       
    // {
    //     id: 45,
    //     label: 'MENUITEMS.TASKS.TEXT',
    //     icon: 'bx-task',
    //     subItems: [
    //         {
    //             id: 46,
    //             label: 'MENUITEMS.TASKS.LIST.TASKLIST',
    //             link: '/',
    //             parentId: 45
    //         },
    //         {
    //             id: 47,
    //             label: 'MENUITEMS.TASKS.LIST.KANBAN',
    //             link: '/',
    //             parentId: 45
    //         },
    //         {
    //             id: 48,
    //             label: 'MENUITEMS.TASKS.LIST.CREATETASK',
    //             link: '/',
    //             parentId: 45
    //         }
    //     ]
    // }    
];

