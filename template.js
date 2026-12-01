const JSON = require('JSON');
const getRequestHeader = require('getRequestHeader');
const getAllEventData = require('getAllEventData');
const getTimestampMillis = require('getTimestampMillis');
const getType = require('getType');
const sendHttpRequest = require('sendHttpRequest');
const encodeUriComponent = require('encodeUriComponent');
const makeNumber = require('makeNumber');
const makeString = require('makeString');
const generateRandom = require('generateRandom');

/*==============================================================================
==============================================================================*/

const eventData = getAllEventData();

const url = eventData.page_location || getRequestHeader('referer');
if (url && url.lastIndexOf('https://gtm-msr.appspot.com/', 0) === 0) {
  return data.gtmOnSuccess();
}

const documentId = data.documentKey || generateDocumentId();
const documentUrl =
  getStapeStoreDocumentUrl(data, documentId) + getIncrementQueryString(data);
const method = data.storeMerge ? 'PATCH' : 'PUT';
const input = data.addEventData ? eventData : {};

if (data.addTimestamp) input[data.timestampFieldName] = getTimestampMillis();
if (data.customDataList) {
  data.customDataList.forEach((d) => {
    if (data.skipNilValues) {
      const dType = getType(d.value);
      if (dType === 'undefined' || dType === 'null') return;
    }
    if (getType(d.name) === 'string' && d.name.indexOf('.') !== -1) {
      const nameParts = d.name.split('.');
      let obj = input;
      for (let i = 0; i < nameParts.length - 1; i++) {
        const part = nameParts[i];
        if (!obj[part]) {
          obj[part] = {};
        }
        obj = obj[part];
      }
      obj[nameParts[nameParts.length - 1]] = d.value;
    } else {
      input[d.name] = d.value;
    }
  });
}

sendHttpRequest(
  documentUrl,
  { method: method, headers: { 'Content-Type': 'application/json' } },
  JSON.stringify(input)
).then(
  (response) => {
    const responseStatusCode = response.statusCode;
    if (responseStatusCode === 200) data.gtmOnSuccess();
    else data.gtmOnFailure();
  },
  (response) => {
    data.gtmOnFailure();
  }
);

/*==============================================================================
  Vendor related functions
==============================================================================*/

function getStapeStoreBaseUrl(data) {
  let containerIdentifier;
  let defaultDomain;
  let containerApiKey;
  const collectionPath =
    'collections/' + enc(data.stapeStoreCollectionName || 'default') + '/documents';

  const shouldUseDifferentStore =
    isUIFieldTrue(data.useDifferentStapeStore) &&
    getType(data.stapeStoreContainerApiKey) === 'string';
  if (shouldUseDifferentStore) {
    const containerApiKeyParts = data.stapeStoreContainerApiKey.split(':');

    const containerLocation = containerApiKeyParts[0];
    const containerRegion = containerApiKeyParts[3] || 'io';
    containerIdentifier = containerApiKeyParts[1];
    defaultDomain = containerLocation + '.stape.' + containerRegion;
    containerApiKey = containerApiKeyParts[2];
  } else {
    containerIdentifier = getRequestHeader('x-gtm-identifier');
    defaultDomain = getRequestHeader('x-gtm-default-domain');
    containerApiKey = getRequestHeader('x-gtm-api-key');
  }

  return (
    'https://' +
    enc(containerIdentifier) +
    '.' +
    enc(defaultDomain) +
    '/stape-api/' +
    enc(containerApiKey) +
    '/v2/store/' +
    collectionPath
  );
}

function getStapeStoreDocumentUrl(data, documentId) {
  const storeBaseUrl = getStapeStoreBaseUrl(data);
  return storeBaseUrl + '/' + enc(documentId);
}

function getIncrementQueryString(data) {
  if (
    !data.storeMerge ||
    !data.incrementOrDecrementValue ||
    !data.customDataIncrementOrDecrementList
  ) {
    return '';
  }

  const incrementParams = [];
  data.customDataIncrementOrDecrementList.forEach((row) => {
    const fieldName = makeString(row.name || '');
    const count = parseWholeNumber(row.count);
    if (!fieldName || getType(count) !== 'number') return;

    const delta = row.operation === 'decrement' ? -count : count;
    incrementParams.push('increment.' + enc(fieldName) + '=' + enc(delta));
  });

  return incrementParams.length ? '?' + incrementParams.join('&') : '';
}

function generateDocumentId() {
  const rnd = makeString(generateRandom(1000000000, 2147483647));

  return 'store_' + makeString(getTimestampMillis()) + rnd;
}

/*==============================================================================
  Helpers
==============================================================================*/

function isUIFieldTrue(field) {
  return [true, 'true', 1, '1'].indexOf(field) !== -1;
}

function parseWholeNumber(value) {
  const MAX_SAFE_INTEGER = 9007199254740991;
  let number;

  const valueType = getType(value);
  if (valueType === 'number') {
    number = value;
  } else if (valueType === 'string') {
    const trimmedValue = value.trim();
    const firstChar = trimmedValue.charAt(0);
    const digits = firstChar === '-' || firstChar === '+' ? trimmedValue.slice(1) : trimmedValue;
    if (!digits) return;
    for (let i = 0; i < digits.length; i++) {
      if ('0123456789'.indexOf(digits.charAt(i)) === -1) return;
    }
    number = makeNumber(trimmedValue);
  } else {
    return;
  }

  if (number % 1 !== 0 || number > MAX_SAFE_INTEGER || number < -MAX_SAFE_INTEGER) return;
  return number;
}

function enc(data) {
  if (['null', 'undefined'].indexOf(getType(data)) !== -1) data = '';
  return encodeUriComponent(makeString(data));
}
