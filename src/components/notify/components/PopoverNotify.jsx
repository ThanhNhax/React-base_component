// import Button from "devextreme-react/button";
// import Popover from "devextreme-react/popover";
// import Tabs from "devextreme-react/tabs";
import React, {useCallback, useEffect, useRef, useState} from "react";

import NotifyItem from "./NotifyItem";
import {useTranslation} from "react-i18next";

import {useNavigate} from "react-router-dom";
import {useDispatch, useSelector} from "react-redux";
import {SystemClient} from "api/system";
import SettingPopup from "components/notify/components/SettingPopup";

const PopoverNotify = () => {
    const {t} = useTranslation("common");
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const {notifies, listUnread} = useSelector((state) => state.notify)

    const [showOverlay, setShowOverlay] = useState(false);
    const [selectedTab, setSelectedTab] = useState(0);
    const [takeAll, setTakeAll] = useState(20);
    const [takeUnread, setTakeUnread] = useState(20);
    const popoverRef = useRef(null);
    const settingPopupRef = useRef(null);

    const fetchData = useCallback(() => {
        dispatch({type: "notify/get-list-notify", payload: {take: takeAll}});
    }, [dispatch, takeAll]);

    const fetchDataUnread = useCallback(() => {
        dispatch({type: "notify/get-list-notify-unread", payload: {take: takeUnread}});
    }, [dispatch, takeUnread]);

    useEffect(() => {
        if (selectedTab === 1) fetchData()
        else fetchDataUnread();
    }, [fetchData, fetchDataUnread, selectedTab]);

    const onItemChanged = useCallback((e) => {
        setSelectedTab(e.itemData.id);
    }, []);

    const handleLoadMore = useCallback(() => {
        if (selectedTab === 1) {
            setTakeAll((prevTake) => prevTake + 20);
            fetchData();
        } else {
            setTakeUnread((prevTake) => prevTake + 20);
            fetchDataUnread();
        }
    }, [selectedTab, fetchData, fetchDataUnread]);

    const closePopover = () => {
        if (popoverRef.current) {
            popoverRef.current.instance.hide();
        }
    };

    const renderNotifications = (notifications) => {
        return notifications?.map((noti, index) => (
            <NotifyItem
                data={noti}
                key={`notify-${noti.id || index}`}
                onClose={closePopover}
            />
        ));
    };

    const tabsDataSource = [
        { id: 0, text: t("unread")},
        { id: 1, text: t("all")},
    ];

    return (
        <>
            {showOverlay && (
                <div
                    className="overlay-popup"
                    onClick={() => {
                        popoverRef.current?.instance?.hide(); // Ẩn popover
                    }}
                />
            )}
            <Popover
                ref={popoverRef}
                target="#notify"
                showEvent="click"
                position="right"
                width={300}
                showTitle={true}
                title={t("notification")}
                wrapperAttr={{class: "notify-popover"}}
                showCloseButton={true}
                onShowing={() => {
                    setShowOverlay(true);
                    fetchDataUnread();
                }}
                onHiding={() => {
                    setShowOverlay(false);
                    setTakeAll(20);
                    setTakeUnread(20);
                    //setSelectedTab(0);
                }}
                height={457}
                toolbarItems={[
                    {
                        toolbar: "bottom",
                        widget: "dxButton",
                        location: "center",
                        options: {
                            stylingMode: "outlined",
                            text: t("viewMore"),
                            type: "submit",
                            onClick: handleLoadMore,
                        },
                    },
                    {
                        cssClass: "btn-setting",
                        toolbar: "top",
                        widget: "dxButton",
                        location: "after",
                        options: {
                            stylingMode: "text",
                            icon: "optionsgear",
                            type: "submit",
                            onClick: () => {
                                popoverRef.current?.instance?.hide();
                                // navigate("/system/NotificationSetting");
                                settingPopupRef.current.onShow();
                            },
                        },
                    },
                ]}
            >
                <div className="notify-container">
                    <div className="notify-header">
                        <Tabs
                            width="auto"
                            className="tab-notify"
                            dataSource={tabsDataSource}
                            onItemClick={onItemChanged}
                            selectedIndex={selectedTab}
                        />
                        <Button
                            className="btn-read-all"
                            stylingMode="text"
                            text={t("readAllTooltip")}
                            onClick={() => {
                                //readAllNotify
                                SystemClient.Notify.update({skip: 0, take: 20,type: 3}).then(()=>{
                                    dispatch({type:'notify/set-count', payload: 0});
                                    if (selectedTab === 1)  fetchData();
                                    else fetchDataUnread();
                                });
                            }}
                        />
                    </div>

                    <div className="item-notify">
                        {selectedTab === 0 ?  <div>{renderNotifications(listUnread)}</div> : <div>{renderNotifications(notifies)}</div>}
                    </div>
                </div>
            </Popover>

           <SettingPopup ref={settingPopupRef}/>

        </>
    );
};

export default PopoverNotify;
