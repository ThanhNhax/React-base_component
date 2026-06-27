import React, { forwardRef, memo, useImperativeHandle } from "react";
import { useTranslation } from "react-i18next";
import { CheckBoxField, FormDataWrapper } from "components/form";
import * as yup from "yup";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import RadioGroupField from "components/form/RadioGroupField";
import TimeBoxField from "components/form/TimeBoxField";

const initialData = {};

const EditingForm = forwardRef(({ data = {} }, ref) => {
  const { t } = useTranslation("common");

  const schema = yup.object().shape({
    // BoardName: yup.string().required(t("boardNameRq")),
  });
  const methods = useForm({
    mode: "onChange",
    defaultValues: {
      ...initialData,
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = methods;

  const watchData = useWatch({ control, name: ["Priority"] });

  useImperativeHandle(ref, () => ({
    submitForm: (onValid, onInvalid) => handleSubmit(onValid, onInvalid)(),
  }));

  const statusOptions = (t) => [
    { value: "always", text: t("always") },
    { value: "duringWorkHour", text: t("duringWorkHour") },
    { value: "custom", text: t("custom") },
  ];

  return (
    <FormDataWrapper methods={methods}>
      <div
        className="col-xs-12 col-sm-12 col-md-12 col-lg-12"
        style={{ fontWeight: "bold" }}
      >
        {t("receiveNotification")}
      </div>
      <CheckBoxField
        fieldName="PushNotification"
        control={control}
        errors={errors}
        label={t("pushNotification")}
        type="string"
        className="col-xs-12 col-sm-12 col-md-3 col-lg-12"
      />
      <CheckBoxField
        fieldName="Email"
        control={control}
        errors={errors}
        label={t("email")}
        type="string"
        className="col-xs-12 col-sm-12 col-md-3 col-lg-12"
      />
      <div
        className="col-xs-12 col-sm-12 col-md-12 col-lg-12"
        style={{ fontWeight: "bold" }}
      >
        {t("notificationTime")}
      </div>
      <RadioGroupField
        control={control}
        errors={errors}
        fieldName="Priority"
        //label="Notification Priority"
        dataSource={statusOptions(t)}
        className="col-xs-12"
      />
      <TimeBoxField
        fieldName="StartTime"
        label={t("startTime")}
        errors={errors}
        className="col-xs-12 col-md-2"
        visible={watchData[0] === "custom"}
      />
      <TimeBoxField
        fieldName="EndTime"
        label={t("endTime")}
        errors={errors}
        className="col-xs-12 col-md-2"
        visible={watchData[0] === "custom"}
      />
    </FormDataWrapper>
  );
});
export default memo(EditingForm);
