import { createContext, useState } from "react";
import { Action, ObjectType } from "../data/constants";
import { useUndoRedo } from "../hooks";
import { Toast } from "@douyinfe/semi-ui";
import { useTranslation } from "react-i18next";
import { otherColor } from "../data/constants";

export const CustomTypesContext = createContext(null);

export default function CustomTypesContextProvider({ children }) {
  const { t } = useTranslation();
  const [customTypes, setCustomTypes] = useState([]);
  const { setUndoStack, setRedoStack } = useUndoRedo();

  const addCustomType = (data, addToHistory = true) => {
    if (data) {
      setCustomTypes((prev) => {
        const temp = prev.slice();
        temp.splice(data.id, 0, data);
        return temp;
      });
    } else {
      setCustomTypes((prev) => [
        ...prev,
        {
          name: `custom_type_${prev.length}`,
          color: otherColor,
          checkDefault: () => true,
          hasCheck: false,
          isSized: false,
          hasPrecision: false,
          hasQuotes: false,
          noDefault: false,
          canIncrement: false,
        },
      ]);
    }
    if (addToHistory) {
      setUndoStack((prev) => [
        ...prev,
        {
          action: Action.ADD,
          element: ObjectType.TYPE,
          message: t("add_custom_type"),
        },
      ]);
      setRedoStack([]);
    }
  };

  const deleteCustomType = (id, addToHistory = true) => {
    if (addToHistory) {
      Toast.success(t("custom_type_deleted"));
      setUndoStack((prev) => [
        ...prev,
        {
          action: Action.DELETE,
          element: ObjectType.TYPE,
          id: id,
          data: customTypes[id],
          message: t("delete_custom_type", {
            typeName: customTypes[id].name,
          }),
        },
      ]);
      setRedoStack([]);
    }
    setCustomTypes((prev) => prev.filter((_, i) => i !== id));
  };

  const updateCustomType = (id, values) => {
    setCustomTypes((prev) =>
      prev.map((type, i) => (i === id ? { ...type, ...values } : type))
    );
  };

  return (
    <CustomTypesContext.Provider
      value={{
        customTypes,
        setCustomTypes,
        addCustomType,
        updateCustomType,
        deleteCustomType,
        customTypesCount: customTypes.length,
      }}
    >
      {children}
    </CustomTypesContext.Provider>
  );
}