// import Popup from "devextreme-react/popup";
import {forwardRef, useImperativeHandle, useRef, useState} from "react";
import NotificationSetting from "components/notify/notificationSetting";
import {POPUP_SIZE} from "utils/enum";


const SettingPopup=forwardRef((props,ref)=>{
    const [open, setOpen]= useState(false);
    const settingRef= useRef(false);
    useImperativeHandle(ref, () => ({
        onShow: ()=>{  setOpen(true); },
        onHide: ()=>{  setOpen(false); }
    }))
    return (
        <Popup
            visible={open}
            width={POPUP_SIZE.M}
            dragEnabled={false}
            onHidden={()=>setOpen(false)}
            hideOnOutsideClick={true}
            showCloseButton
            title={"Notify Setting"}
            toolbarItems={[
                {
                    toolbar: "bottom",
                    widget: "dxButton",
                    location: "after",
                    options: {
                        text: "Save",
                        type: "success",
                        stylingMode: "outlined",
                        onClick: () => {
                            settingRef.current.onSave();
                        },
                    },
                },
                {
                    toolbar: "bottom",
                    widget: "dxButton",
                    location: "after",
                    options: {
                        text: "refresh",
                        stylingMode: "outlined",
                        onClick: () => {
                            settingRef.current.refresh();
                        },
                    },
                },
                {
                    toolbar: "bottom",
                    widget: "dxButton",
                    location: "after",
                    options: {
                        text: "Close",
                        type: "danger",
                        stylingMode: "outlined",
                        onClick: () => {
                            setOpen(false)
                        },
                    },
                },
            ]}
        >
            <NotificationSetting ref={settingRef}/>
        </Popup>
    )
})
export default SettingPopup;