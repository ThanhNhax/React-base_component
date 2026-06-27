import APIClient from "api/APIClient";
export default class LanguageClient extends APIClient{
  async getLanguageBygrid(filter) {
    const res = await super.post("/System/Language/GetLanguagesForGrid",{
      ...filter,
      page: Math.floor(filter?.skip /filter?.take) + 1,
     perPage: filter?.take,
     sortings: []
    });
    return res;
  }

  async updateLanguage(data) {
    const languages = Array.isArray(data?.Data)
      ? data.Data
      : data?.Data
        ? [data.Data]
        : [];

    const res = await super.post(
        "/System/Language/CreateOrUpdateRangeLanguage",
        {
            languages,
        },
    );
    return res;
  }

}

