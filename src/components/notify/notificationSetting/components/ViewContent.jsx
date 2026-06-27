import React, {forwardRef, useCallback, useEffect, useImperativeHandle} from "react";
import {useTranslation} from "react-i18next";
import {useForm, useWatch} from "react-hook-form";
import {CheckBoxField, FormDataWrapper} from "components/form";
import * as yup from "yup";
import {yupResolver} from "@hookform/resolvers/yup";
import RadioGroupField from "components/form/RadioGroupField";
import TimeBoxField from "components/form/TimeBoxField";

import {SystemClient} from "api/system";
import {useDispatch, useSelector} from "react-redux";
import {showSuccessMsg} from "utils/notification";


const statusOptions = (t) => [
    {value: 1, text: t("always")},
    {value: 2, text: t("duringWorkHour")},
    {value: 3, text: t("custom")},
];
const priorityOptions = (t) => [
    {value: 1, text: t("highPiorityOnly")},
    {value: 2, text: t("mediumAndHigh")},
    {value: 3, text: t("allNotifications")},
];

const initialData = {
    Id: 0,
    UserCode: '',
    Function: '',
    Enable: true,
    UseEmail: false,
    SMS: false,
    UseWebNtf: true,
    UseDesktopNtf: false,
    UseAppNtf: false,
    ActiveTimeMode:1,
    ActiveTimeFrom: null,
    ActiveTimeTo: null,
    Level: 1,
    Sound: true,
    IsPrivate: false,
};
const ViewContent = forwardRef( ({data = {}},ref) => {
    const {t} = useTranslation("common");
    const {user} = useSelector((state) => state.auth);
    const dispatch = useDispatch();


    const methods = useForm({
        mode: "onChange",
        defaultValues: initialData,
        resolver: yupResolver(yup.object().shape({})),
    });
    const {control, formState: {errors}, reset} = methods;
    const watchData = useWatch({control, name: ["Enable", "ActiveTimeMode", "Sound"]});
    useEffect(()=>{
        if(user?.EmpCode &&  data.Name){
            SystemClient.Notify.getData({
                type: 5,
                filtering: [
                    {ColumName: "[Function]", TypeFilter: "Equals", ValueDefault: data.Name, DataValue: "text"},
                    {ColumName: "UserCode", TypeFilter: "Equals", ValueDefault: user.EmpCode, DataValue: "text"},
                ]
            }).then(res=>{
                if (res.status === 200 && res.data.Data.List[0]) {
                    reset({...initialData, ...res.data.Data.List[0]});
                }else   reset(initialData);
            })
        }
    },[data.Name, reset, user?.EmpCode])

    const onSubmit = useCallback(() => {
        const _data = methods.getValues();
        _data.Function = data.Name;
        SystemClient.Notify.update({ type:6,Data:_data}).then(res=>{
            if(res.status ===200) showSuccessMsg("Updated");
            dispatch({type:"notify/get-setting"});
        })

    }, [methods, data?.Name ])

    useImperativeHandle(ref, () => ({
        saveData:onSubmit
    }))
    return (
        <>
            <FormDataWrapper methods={methods}>
                <CheckBoxField
                    fieldName="Enable"
                    control={control}
                    errors={errors}
                    label={t("Enable")}
                    type="boolean"
                    className="col-xs-12 col-sm-12 col-md-3 col-lg-12"
                />
                <div
                    className="col-xs-12 col-sm-12 col-md-12 col-lg-12"
                    style={{fontWeight: "bold"}}
                >
                    {t("receiveNotification")}
                </div>
                <CheckBoxField
                    fieldName="UseWebNtf"
                    control={control}
                    errors={errors}
                    label={t("pushNotification")}
                    type="boolean"
                    className="col-xs-12 col-sm-12 col-md-3 col-lg-12"
                />
                <CheckBoxField
                    fieldName="UseEmail"
                    control={control}
                    errors={errors}
                    label={t("email")}
                    type="boolean"
                    className="col-xs-12 col-sm-12 col-md-3 col-lg-12"
                />
                <CheckBoxField
                    fieldName="UseAppNtf"
                    control={control}
                    errors={errors}
                    label={t("inAppNotification")}
                    type="boolean"
                    className="col-xs-12 col-sm-12 col-md-3 col-lg-12"
                />
                {/*<CheckBoxField*/}
                {/*    fieldName="SMS"*/}
                {/*    control={control}*/}
                {/*    errors={errors}*/}
                {/*    label={t("sms")}*/}
                {/*    type="boolean"*/}
                {/*    className="col-xs-12 col-sm-12 col-md-3 col-lg-12"*/}
                {/*/>*/}
                <CheckBoxField
                    fieldName="UseDesktopNtf"
                    control={control}
                    errors={errors}
                    label={t("desktopNotification")}
                    type="boolean"
                    className="col-xs-12 col-sm-12 col-md-3 col-lg-12"
                />
                <div
                    className="col-xs-12 col-sm-12 col-md-12 col-lg-12"
                    style={{fontWeight: "bold"}}
                >
                    {t("notificationTime")}
                </div>
                <RadioGroupField
                    control={control}
                    errors={errors}
                    fieldName="ActiveTimeMode"
                    dataSource={statusOptions(t)}
                    className="col-xs-12"
                />
                <TimeBoxField
                    fieldName="ActiveTimeFrom"
                    label={t("startTime")}
                    errors={errors}
                    className="col-xs-12 col-md-6"
                    visible={watchData[1] === 3}
                />
                <TimeBoxField
                    fieldName="ActiveTimeTo"
                    label={t("endTime")}
                    errors={errors}
                    className="col-xs-12 col-md-6"
                    visible={watchData[1] === 3}
                />
                <div className="col-xs-12 col-sm-12 col-md-12 col-lg-12"
                     style={{fontWeight: "bold"}}>{t("priorityLevel")}</div>
                <RadioGroupField
                    control={control}
                    errors={errors}
                    fieldName="Level"
                    dataSource={priorityOptions(t)}
                    className="col-xs-12"
                />
                <div
                    className="col-xs-12 col-sm-12 col-md-12 col-lg-12"
                    style={{fontWeight: "bold"}}
                >
                    {t("soundSettings")}
                </div>

                <CheckBoxField
                    fieldName="Sound"
                    control={control}
                    errors={errors}
                    label={t("Sound")}
                    type="boolean"
                    className="col-xs-12 col-sm-12 col-md-3 col-lg-12"
                />
                <CheckBoxField
                    fieldName="IsPrivate"
                    control={control}
                    errors={errors}
                    label={t("Private")}
                    type="boolean"
                    className="col-xs-12 col-sm-12 col-md-3 col-lg-12"
                />
            </FormDataWrapper>
        </>
    );
});

export default ViewContent;
