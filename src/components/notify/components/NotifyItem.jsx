import React, { useCallback, useMemo } from "react";

import { parseDate } from "utils/utlis";

import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { SystemClient } from "api/system";

const NotifyFunction = {
  APPROVALDOC: { id: 51, path: "/ApprDoc/Index" },
  RESOURCEMGT: { id: 66, path: "/RM/ResourceMng" },
};

const parseDateNotify = (createdAt, t) => {
  const createdDate = new Date(createdAt);
  const now = new Date();
  const diffInMs = now - createdDate;
  const diffInMinutes = Math.floor(diffInMs / 60000);
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInMinutes < 3) return t("fewMinutesAgo");
  if (diffInMinutes < 60 && diffInMinutes >= 3)
    return `${diffInMinutes} ${t("minuteAgo")}`;
  if (diffInHours < 24) return `${diffInHours} ${t("hourAgo")}`;
  if (diffInDays < 3) return `${diffInDays} ${t("dayAgo")}`;

  return parseDate(createdAt);
};

const NotifyItem = ({ data, onClose }) => {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.system);
  const { notifyUnreadCnt } = useSelector((state) => state.notify);

  const navigate = useNavigate();
  const { t } = useTranslation("common");

  const { objMessage, objKey } = useMemo(() => {
    return {
      objMessage: JSON.parse(data.Message),
      objKey: JSON.parse(data.KeyCode),
    };
  }, [data]);

  const getNotifyAction = (notify) => {
    switch (notify.MenuID) {
      case "APPROVALDOC": {
        navigate(NotifyFunction.APPROVALDOC.path, {
          state: { key: notify?.KeyCode, data: objKey },
        });
        break;
      }
      case "RESOURCEMGT": {
        navigate(NotifyFunction.RESOURCEMGT.path, {
          state: { key: notify?.KeyCode, data: objKey },
        });
        break;
      }
      default:
        break;
    }
  };

  const notifyNavigateAction = useCallback(() => {
    if (!data.IsRead) {
      dispatch({
        type: "notify/set-count",
        payload: notifyUnreadCnt > 0 ? notifyUnreadCnt - 1 : 0,
      });
    }
    //readNotify
    SystemClient.Notify.update({
      skip: 0,
      take: 20,
      type: 2,
      Data: { Id: data?.Id.toString() },
    }).then(() => {});
    getNotifyAction(data);
    if (onClose) onClose();
  }, [data]);

  const user = userData.find((u) => u.EmpCode === objMessage?.Actor);
  const userCreator = userData.find((u) => u.EmpCode === objMessage?.Creator);

  const empName = user ? user.EmpName : "No Name";
  const empCreatorName = userCreator ? userCreator.EmpName : "No Name";
  const empImage = userCreator ? userCreator.EmpImage : null;
  return (
    <>
      <div
        className={`notify__item read-${data.IsRead}`}
        onClick={notifyNavigateAction}
      >
        <div className="notify__item-content">
          <div className={`notify__item-content--status ${data.notifyStatus}`}>
            <img
              className="icon"
              style={{ width: "40px", height: "40px", borderRadius: "50%" }}
              src={`data:image/png;base64, ${empImage}`}
              alt=""
            />
          </div>
          <div className="notify__item-content--text">
            {data.Status === "ADD" && (
              <div>
                {t("ApprovalDoc")}
                <span className="highlight-text">{objMessage?.Title}</span>
                {t("createdBy")}
                <span>{t("by")}</span>

                <span className="highlight-text"> {empCreatorName} </span>
                {t("needApproval")}
              </div>
            )}
            {data.Status === "APPROVE" && (
              <div>
                {t("ApprovalDoc")}
                <span className="highlight-text">{objMessage?.Title}</span>
                <span className="highlight-text approve">
                  {t("approvedBy")}
                </span>
                <span>{t("by")}</span>
                <span className="highlight-text"> {empName}</span>
                <span>.</span>
              </div>
            )}
            {data.Status === "REJECT" && (
              <div>
                {t("ApprovalDoc")}
                <span className="highlight-text">{objMessage?.Title}</span>
                <span className="highlight-text reject">{t("rejectedBy")}</span>
                <span>{t("by")}</span>

                <span className="highlight-text"> {empName}</span>
                <span>.</span>
              </div>
            )}

            <p>{parseDateNotify(data?.CreatedAt, t)}</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotifyItem;
