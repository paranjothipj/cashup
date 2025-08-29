// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

// export const environment = {
//   production: false,
//   defaultauth: 'fakebackend',
//   firebaseConfig: {
//     apiKey: "",
//     authDomain: "",
//     databaseURL: "",
//     projectId: "",
//     storageBucket: "",
//     messagingSenderId: "",
//     appId: "",
//     measurementId: ""
//   }
// };

export const environment = {
  production: false,
  defaultauth: 'stagin',

  //Stagin API's
  //  baseUrl: 'https://tts-api-stg.hulcd.com/',
  //  pyApiurl: 'https://tts-pro-stg.hulcd.com/', 
  // UAT API's
   baseUrl: 'https://cashup-api-uat.hulcd.com/',
   pyApiurl: 'https://cashup-pro-uat.hulcd.com/',
  // QA
  //baseUrl: 'https://cashup-api-qa.hulcd.com/',
  //pyApiurl: 'https://cashup-pro-qa.hulcd.com/' 
  //Prod API's
  // baseUrl: 'https://cashup-api-prod.hulcd.com/',
  // pyApiurl: 'https://cashup-pro-prod.hulcd.com/'
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
