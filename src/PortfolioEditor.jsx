import React, { useState } from "react";
import { Monitor, Smartphone, ArrowLeft, Download, Save } from "lucide-react";
import { section, uid } from "./design";
import { downloadHtmlTemplate } from "./Page";
import { wireframe } from "../training/showcase.mjs";
import { referenceCss, portraitCss } from "../training/reference.mjs";
import { portrait } from "./portfolioFrames";
import actions from "./portfolio-actions.js?raw";
import scriptUrl from "./portfolio-actions.js?url&no-inline";
import "./portfolio-editor.css";

const options = {
  layout: ["Bố cục", "Ảnh phải", "Ảnh trái", "Có mục lục"],
  projects: ["Dự án", "Lưới hai cột", "Nổi bật dự án đầu", "Danh sách"],
  typography: ["Kiểu chữ", "Sans", "Serif đứng", "Serif nghiêng"],
};
const reference = {
  navigation: referenceCss(),
  portrait: portraitCss(),
  figure: portrait,
};
function cover(b) {
  return section(b.name, b.role);
}
export function portfolioProject(brief, portfolio) {
  return {
    kind: "project",
    id: uid(),
    name: "Portfolio · " + portfolio.brief.name,
    brief,
    frame: true,
    blocks: [cover(portfolio.brief)],
    portfolio,
  };
}
export default function PortfolioEditor({ initial, save, run, msg, exit }) {
  const [p, setP] = useState(initial),
    [mobile, setMobile] = useState(false),
    [dirty, setDirty] = useState(false);
  const { brief: b, choice, learned, count } = p.portfolio;
  function update(patch) {
    setDirty(true);
    setP({ ...p, portfolio: { ...p.portfolio, ...patch } });
  }
  function change(key, value) {
    update({ brief: { ...b, [key]: value } });
  }
  function patchSections(fn) {
    const rows = structuredClone(b.sections);
    fn(rows);
    change("sections", rows);
  }
  const render = (standalone) =>
    wireframe(b, {
      ...choice,
      reference: {
        ...reference,
        ...(standalone ? { actions } : { external: scriptUrl }),
      },
    });
  function persist(back = false) {
    run(async () => {
      if (dirty) {
        const next = {
          ...p,
          blocks: [cover(b)],
          name:
            initial.name === "Portfolio · " + initial.portfolio.brief.name
              ? "Portfolio · " + b.name
              : p.name,
        };
        await save(next);
        setP(next);
        setDirty(false);
      }
      if (back) await exit();
      else msg("Đã lưu Portfolio");
    }, "Đang lưu dự án…");
  }
  return (
    <div className="pf-editor">
      <header>
        <button onClick={() => persist(true)}>
          <ArrowLeft size={16} /> Dự án
        </button>
        <strong>{p.name}</strong>
        <button
          aria-label="Máy tính"
          aria-pressed={!mobile}
          onClick={() => setMobile(false)}
        >
          <Monitor size={17} />
        </button>
        <button
          aria-label="Điện thoại"
          aria-pressed={mobile}
          onClick={() => setMobile(true)}
        >
          <Smartphone size={17} />
        </button>
        <button onClick={() => persist()}>
          <Save size={16} />
          {dirty ? "Lưu thay đổi" : "Đã lưu"}
        </button>
        <button
          className="pf-download"
          onClick={() => downloadHtmlTemplate(p.name, render(true))}
        >
          <Download size={16} />
          Tải mã
        </button>
      </header>
      <main>
        <aside>
          <small>FORMA　/　PORTFOLIO</small>
          <h2>Khung sườn</h2>
          {b.sections && (
            <>
              <small>
                PORTFOLIO AI ·{" "}
                {p.portfolio.usage
                  ? p.portfolio.usage + " token"
                  : "Chưa có số token thực tế"}
              </small>
              <p>{p.portfolio.reason}</p>
              <p>
                Nội dung AI là bản nháp. Kiểm tra kinh nghiệm, khách hàng và cam
                kết dịch vụ trước khi chia sẻ.
              </p>
            </>
          )}
          <p>
            {count} hồ sơ đã học · {learned.length}/3 vùng do Forma chọn ban
            đầu.
          </p>
          <details>
            <summary>Yêu cầu ban đầu</summary>
            <p>{p.brief}</p>
            {p.refs?.length > 0 && (
              <p>
                Tệp đính kèm được lưu để tham khảo. Bản này chỉ phân tích văn
                bản.
              </p>
            )}
          </details>
          {Object.entries(options).map(([key, [label, ...names]]) => (
            <label key={key}>
              {label}
              <select
                value={choice[key]}
                onChange={(e) =>
                  update({
                    choice: { ...choice, [key]: Number(e.target.value) },
                  })
                }
              >
                {names.map((n, i) => (
                  <option key={n} value={i}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          ))}
          {b.sections && (
            <>
              <label className="pf-switch">
                <input
                  type="checkbox"
                  checked={b.portrait}
                  onChange={(e) =>
                    update({
                      brief: {
                        ...b,
                        portrait: e.target.checked,
                        badges:
                          b.badges.length === 2
                            ? b.badges
                            : ["Portfolio", b.role],
                      },
                    })
                  }
                />
                Khung chân dung
              </label>
              <h3>Thứ tự trang</h3>
              {b.sections.map(([kind, title, rows], i) => (
                <div key={i}>
                  <div className="pf-order">
                    <b>
                      {i + 1}. {kind === "intro" ? "Giới thiệu" : title}
                    </b>
                    {[-1, 1].map((d) => (
                      <button
                        key={d}
                        aria-label={(d < 0 ? "Đưa lên " : "Đưa xuống ") + title}
                        disabled={!b.sections[i + d]}
                        onClick={() =>
                          patchSections((a) => {
                            [a[i], a[i + d]] = [a[i + d], a[i]];
                          })
                        }
                      >
                        {d < 0 ? "↑" : "↓"}
                      </button>
                    ))}
                  </div>
                  {kind !== "intro" && (
                    <details>
                      <summary>Sửa mục {i + 1}</summary>
                      <label>
                        Tiêu đề
                        <input
                          value={title}
                          maxLength={100}
                          onChange={(e) =>
                            patchSections((a) => {
                              a[i][1] = e.target.value;
                            })
                          }
                        />
                      </label>
                      {rows.map((pair, j) =>
                        pair.map((value, k) => (
                          <label key={j + "-" + k}>
                            {k ? "Nội dung" : "Nhãn"} {j + 1}
                            <textarea
                              value={value}
                              maxLength={320}
                              onChange={(e) =>
                                patchSections((a) => {
                                  a[i][2][j][k] = e.target.value;
                                })
                              }
                            />
                          </label>
                        )),
                      )}
                    </details>
                  )}
                </div>
              ))}
            </>
          )}
          <h3>{b.sections ? "Nội dung Portfolio" : "Nội dung mẫu"}</h3>
          {Object.entries({
            name: "Họ tên",
            role: "Nghề nghiệp",
            bio: "Giới thiệu",
            cta: "Nút liên hệ",
          }).map(([key, label]) => (
            <label key={key}>
              {label}
              {key === "bio" ? (
                <textarea
                  rows={3}
                  maxLength={220}
                  value={b[key]}
                  onChange={(e) => change(key, e.target.value)}
                />
              ) : (
                <input
                  maxLength={70}
                  value={b[key]}
                  onChange={(e) => change(key, e.target.value)}
                />
              )}
            </label>
          ))}
          {b.sections &&
            Object.entries({
              badges: "Nhãn chân dung",
              skills: "Kỹ năng",
              services: "Dịch vụ",
              asset: "Nhãn ảnh",
              more: "Nhãn chi tiết",
            }).map(([key, label]) =>
              Array.isArray(b[key]) ? (
                b[key].length > 0 && (
                  <details key={key}>
                    <summary>{label}</summary>
                    {b[key].map((value, i) => (
                      <label key={i}>
                        {label} {i + 1}
                        <input
                          maxLength={100}
                          value={value}
                          onChange={(e) =>
                            change(
                              key,
                              b[key].map((v, j) =>
                                i === j ? e.target.value : v,
                              ),
                            )
                          }
                        />
                      </label>
                    ))}
                  </details>
                )
              ) : (
                <label key={key}>
                  {label}
                  <input
                    value={b[key]}
                    maxLength={60}
                    onChange={(e) => change(key, e.target.value)}
                  />
                </label>
              ),
            )}
          {b.work.map((work, i) => (
            <details key={i}>
              <summary>
                {i + 1}. {work[0]}
              </summary>
              {work.map((v, j) => (
                <label key={j}>
                  {["Tên dự án", "Loại", "Mô tả", b.more][j]}
                  <textarea
                    value={v}
                    maxLength={j < 2 ? 70 : 300}
                    onChange={(e) => {
                      const rows = structuredClone(b.work);
                      rows[i][j] = e.target.value;
                      change("work", rows);
                    }}
                  />
                </label>
              ))}
            </details>
          ))}
        </aside>
        <section>
          <iframe
            title="Khung Portfolio"
            sandbox="allow-scripts"
            style={{ width: mobile ? 390 : "100%" }}
            srcDoc={render(false)}
          />
        </section>
      </main>
    </div>
  );
}
