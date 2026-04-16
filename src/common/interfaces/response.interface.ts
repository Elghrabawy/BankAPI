export interface singleDataResponse<T> {
  status: 'success';
  data: Partial<T>;
}

export interface multiDataResponse<T> {
  status: 'success';
  count: number;
  data: Partial<T>[];
}
