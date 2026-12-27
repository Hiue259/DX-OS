// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it } from "vitest";
import { translateBackend, translateData } from "./backendMessages";
import { errorMessageFor, registerErrorMessages, statusMessageFor } from "./errorMessages";

describe("messages of the backend", () => {
  it("keeps the English text for another language and an unknown message", () => {
    expect(translateBackend("Something new", "en")).toBe("Something new");
    expect(translateBackend("Something new")).toBe("Something new");
    expect(translateBackend("")).toBe("");
    expect(translateBackend("a new problem; another one")).toBe("a new problem; another one");
  });

  it("translates the position of a problem in a model file", () => {
    expect(translateBackend("line 3, column 5: Something new")).toBe("dòng 3, cột 5: Something new");
  });

  it.each([
    ["day fri is listed twice", "Ngày fri được ghi hai lần"],
    ["holidays has at most 100 dates", "holidays có tối đa 100 ngày nghỉ"],
    ["holiday 2027-01-01 is listed twice", "Ngày nghỉ 2027-01-01 được ghi hai lần"],
    ["unknown calendar, declared in calendars: office, support", "Lịch làm việc không có, các lịch khai trong calendars: office, support"],
    ["formula is longer than 240 characters", "formula dài quá 240 ký tự"],
    ["formula nests parentheses more than 12 deep", "formula lồng dấu ngoặc sâu quá 12 cấp"],
    ["formula: unexpected ')'", "formula: Gặp ')' ở vị trí không hợp lệ"],
    ["formula: '$' is not allowed", "formula: Không được dùng '$'"],
    ["formula: ''' is not allowed", "formula: Không được dùng '''"],
    ["formula: expected ')' at the end", "formula: Thiếu ')' ở cuối"],
    ["formula: expected ',' before '*'", "formula: Cần có ',' trước '*'"],
    ["formula: 'name' is not a number or date field of this entity", "formula: 'name' không phải trường kiểu number hoặc date của loại hồ sơ này"],
    ["formula reads future_value, a calculated field declared after it", "formula đọc future_value, một trường tính toán được khai sau nó"],
  ])("translates calendar and formula values: %s", (english, vietnamese) => {
    expect(translateBackend(english, "vi")).toBe(vietnamese);
    expect(translateBackend(english, "en")).toBe(english);
  });

  it("keeps model file keys and syntax in calendar and formula guidance", () => {
    expect(translateBackend("hours is a list of spans such as ['08:00-12:00', '13:30-17:30']", "vi")).toBe(
      "hours là danh sách các khung giờ, ví dụ ['08:00-12:00', '13:30-17:30']",
    );
    expect(translateBackend("formula: unexpected ')'; formula: unexpected ','", "vi")).toBe(
      "formula: Gặp ')' ở vị trí không hợp lệ; formula: Gặp ',' ở vị trí không hợp lệ",
    );
    expect(translateBackend("formula: round(x, n) takes n from 0 to 9", "vi")).toBe(
      "formula: round(x, n) nhận n từ 0 đến 9",
    );
    expect(translateBackend("line 3, column 5: formula gives a date; subtract two date fields to get a number of days", "vi")).toBe(
      "dòng 3, cột 5: formula cho kết quả kiểu date; hãy trừ hai trường kiểu date để tính số ngày",
    );
  });

  it("translates the reasons the account service gives for a refused input", () => {
    expect(translateBackend("username: contains characters that are not allowed")).toBe("username: Có ký tự không được phép");
    expect(translateBackend("email: is not a valid email address")).toBe("email: Không phải địa chỉ email hợp lệ");
    expect(translateBackend("username: must have between 3 and 255 characters")).toBe("username: Phải có từ 3 đến 255 ký tự");
    expect(translateBackend("temporaryPassword: does not meet the password policy: minimum length 8")).toBe(
      "temporaryPassword: Không đạt chính sách mật khẩu: minimum length 8",
    );
  });

  it("translates lists and the fields of a form, and leaves other values", () => {
    expect(translateData(["Something new", 2])).toEqual(["Something new", 2]);
    expect(translateData({ title: "Something new", rows: 2 })).toEqual({ title: "Something new", rows: 2 });
    expect(translateData(null)).toBeNull();
  });

  it("prefers a registered message of an error code", () => {
    registerErrorMessages({ ERR_TEST: "Thông báo thử" });
    expect(errorMessageFor("ERR_TEST", "raw")).toBe("Thông báo thử");
    expect(errorMessageFor(undefined, "raw")).toBe("raw");
    expect(errorMessageFor("ERR_UNKNOWN", "raw")).toBe("raw");
    expect(statusMessageFor(500)).toContain("500");
  });
});
