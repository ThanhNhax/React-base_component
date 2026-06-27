export const columns = (t) => {
    return [
        {
            dataField: "Id",
            caption: t("no"),
            alignment: "center",
            width: 80,
        },
        {
            dataField: "Name",
            caption: t("item"),
            alignment: "left",
            width: 120,
        },
        {
            dataField: "Description",
            caption: t("detailedDescription"),
            alignment: "left",
            hidingPriority: 8,
        },
    ];
};

export const columnFilter = [
    {
        dataField: "No",
        dataValue: "text",
    },
    {
        dataField: "Item",
        dataValue: "text",
    },
    {
        dataField: "DetailedDescription",
        dataValue: "text",
    },

    {
        dataField: "Action",
        dataValue: "BOOL",
    },
];
