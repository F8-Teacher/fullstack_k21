import { md5 } from "./md5.js";

export const hashParam = (query: URLSearchParams) => {
    const searchParams = new URLSearchParams(query as unknown as URLSearchParams);
    searchParams.sort();
    const params = md5(searchParams.toString());
    return params
}