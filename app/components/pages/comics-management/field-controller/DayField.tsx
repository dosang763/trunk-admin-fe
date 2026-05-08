import { Control, Controller } from "react-hook-form";
import { ComicForm } from "../ComicUploadForm";
import { Input } from "@/app/components/bases/Input";
import { useEffect, useState } from "react";
import { TAdminSetting } from "@/app/shared/types/adminSetting.type";
import adminSettingAPI from "@/app/features/configuration/adminSettingAPI";
import { SettingGroup } from "@/app/utils/enum";

interface DayFieldProps {
  name: keyof ComicForm;
  control: Control<ComicForm>;
}

const DayField = ({ control }: DayFieldProps) => {
  const [dayOptions, setDayOptions] = useState<TAdminSetting[]>([]);

  useEffect(() => {
    (async () => {
      try {
        await adminSettingAPI
          .fetchAdminSettingByGroup({
            group: SettingGroup.CONTENT_DATE,
          })
          .then((res) => {
            setDayOptions(res.data.data);
          });
      } catch {
        // console.error("Error:", err);
      }
    })();
  }, []);

  return (
    <Controller
      name="dateIds"
      control={control}
      rules={{
        required: "The field is required",
      }}
      render={({ field: { onChange, value, ...field }, fieldState: { error } }) => {
        return (
          <>
            <div className="flex items-center gap-5 flex-wrap">
              {dayOptions.map((item, index) => (
                <div className="flex items-center gap-2" key={index}>
                  <Input
                    id={`${item.id}`}
                    {...field}
                    type="checkbox"
                    value={item.value}
                    checked={value.includes(item.id)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      const newValue = checked
                        ? [...(value || []), item.id]
                        : (value || []).filter((v) => v !== item.id);
                      onChange(newValue);
                    }}
                    className="w-5 h-5 cursor-pointer"
                  />
                  <label htmlFor={`${item.id}`} className="cursor-pointer select-none">
                    {item.value}
                  </label>
                </div>
              ))}
            </div>
            {error && <p className="text-red-400">{error.message}</p>}
          </>
        );
      }}
    />
  );
};

export default DayField;
