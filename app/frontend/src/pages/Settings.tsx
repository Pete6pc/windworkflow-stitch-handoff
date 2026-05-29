import { FormEvent, useEffect, useState } from "react";
import { apiClient } from "../api/client";
import type { AppConfig } from "../api/types";
import { Button } from "../components/Button";
import { Notice } from "../components/Notice";
import { StatusBadge } from "../components/StatusBadge";

type ConfigForm = {
  organizationName: string;
  accountName: string;
  desktopOutputDir: string;
  apiBase: string;
  model: string;
  apiKey: string;
  temperature: number;
  tone: string;
  forbiddenWords: string;
  riskRules: string;
};

const emptyForm: ConfigForm = {
  organizationName: "",
  accountName: "",
  desktopOutputDir: "",
  apiBase: "",
  model: "",
  apiKey: "",
  temperature: 0.2,
  tone: "",
  forbiddenWords: "",
  riskRules: ""
};

function configToForm(config: AppConfig): ConfigForm {
  return {
    organizationName: config.organizationName,
    accountName: config.accountName,
    desktopOutputDir: config.desktopOutputDir,
    apiBase: config.model.apiBase,
    model: config.model.model,
    apiKey: "",
    temperature: config.model.temperature,
    tone: config.rules.tone,
    forbiddenWords: config.rules.forbiddenWords.join("\n"),
    riskRules: config.rules.riskRules.join("\n")
  };
}

export function Settings() {
  const [form, setForm] = useState<ConfigForm>(emptyForm);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [clearingKey, setClearingKey] = useState(false);
  const [folderLoading, setFolderLoading] = useState(false);
  const [notice, setNotice] = useState<{ tone: "success" | "danger" | "warning" | "info"; title: string; message: string } | null>(null);

  const load = async () => {
    setLoading(true);
    const result = await apiClient.getConfig();
    if (result.ok && result.data) {
      setForm(configToForm(result.data));
      setHasApiKey(result.data.model.hasApiKey);
    } else {
      setNotice({ tone: "danger", title: "加载失败", message: result.error ?? "未知错误" });
    }
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const save = async (event?: FormEvent, clearApiKey = false) => {
    event?.preventDefault();
    if (clearApiKey) setClearingKey(true);
    else setSaving(true);
    const result = await apiClient.saveConfig({
      config: {
        organizationName: form.organizationName,
        accountName: form.accountName,
        desktopOutputDir: form.desktopOutputDir,
        model: {
          apiBase: form.apiBase,
          model: form.model,
          apiKey: form.apiKey || undefined,
          temperature: Number(form.temperature)
        },
        rules: {
          tone: form.tone,
          forbiddenWords: form.forbiddenWords.split("\n").map((item) => item.trim()).filter(Boolean),
          riskRules: form.riskRules.split("\n").map((item) => item.trim()).filter(Boolean)
        }
      },
      clearApiKey
    });
    if (result.ok && result.data) {
      setNotice({ tone: "success", title: clearApiKey ? "API Key 已清除" : "配置已保存", message: result.data.config.model.model });
      setHasApiKey(result.data.config.model.hasApiKey);
      setForm(configToForm(result.data.config));
    } else {
      setNotice({ tone: "danger", title: clearApiKey ? "清除失败" : "保存失败", message: result.error ?? "未知错误" });
    }
    setClearingKey(false);
    setSaving(false);
  };

  const testModel = async () => {
    setTesting(true);
    const result = await apiClient.testModel({ apiBase: form.apiBase, model: form.model, apiKey: form.apiKey || undefined });
    if (result.ok && result.data) {
      setNotice({ tone: "success", title: "模型连接正常", message: result.data.message });
    } else {
      setNotice({ tone: "danger", title: "模型测试失败", message: result.error ?? "未知错误" });
    }
    setTesting(false);
  };

  const openFolder = async () => {
    setFolderLoading(true);
    const result = await apiClient.openOutputFolder();
    if (result.ok && result.data) setNotice({ tone: "success", title: "已打开桌面输出文件夹", message: result.data.dir });
    else setNotice({ tone: "danger", title: "打开失败", message: result.error ?? "未知错误" });
    setFolderLoading(false);
  };

  if (loading) return <div className="hero-skeleton" />;

  return (
    <div className="page-stack settings-page">
      <section className="toolbar-row">
        <div>
          <p className="eyebrow">System settings</p>
          <h2>系统配置</h2>
          <p>配置组织、公众号、输出目录、模型连接与默认审核规则。API Key 由本地后端保存，前端只显示连接状态。</p>
        </div>
        <div className="toolbar-actions">
          <Button loading={folderLoading} variant="soft" onClick={openFolder}>{folderLoading ? "正在打开" : "打开桌面输出文件夹"}</Button>
        </div>
      </section>

      {notice ? <Notice tone={notice.tone} title={notice.title} message={notice.message} /> : null}

      <form className="settings-grid" onSubmit={(event) => save(event, false)}>
        <section className="panel-card form-panel">
          <div className="panel-title-row">
            <div>
              <p className="eyebrow">Organization</p>
              <h2>基础信息</h2>
            </div>
            <StatusBadge value="ok" />
          </div>
          <label className="form-field"><span>组织名称</span><input value={form.organizationName} onChange={(event) => setForm({ ...form, organizationName: event.target.value })} /></label>
          <label className="form-field"><span>公众号名称</span><input value={form.accountName} onChange={(event) => setForm({ ...form, accountName: event.target.value })} /></label>
          <label className="form-field"><span>输出目录</span><input value={form.desktopOutputDir} onChange={(event) => setForm({ ...form, desktopOutputDir: event.target.value })} /></label>
        </section>

        <section className="panel-card form-panel">
          <div className="panel-title-row">
            <div>
              <p className="eyebrow">Model</p>
              <h2>模型连接</h2>
            </div>
            <StatusBadge value={hasApiKey ? "ok" : "warning"} />
          </div>
          <label className="form-field"><span>API Base</span><input value={form.apiBase} onChange={(event) => setForm({ ...form, apiBase: event.target.value })} /></label>
          <label className="form-field"><span>模型名</span><input value={form.model} onChange={(event) => setForm({ ...form, model: event.target.value })} /></label>
          <label className="form-field"><span>API Key</span><input type="password" value={form.apiKey} onChange={(event) => setForm({ ...form, apiKey: event.target.value })} placeholder={hasApiKey ? "已保存 Key，留空则继续使用" : "输入后保存"} /></label>
          <label className="form-field"><span>Temperature：{form.temperature}</span><input type="range" min="0" max="1" step="0.1" value={form.temperature} onChange={(event) => setForm({ ...form, temperature: Number(event.target.value) })} /></label>
          <div className="button-cluster">
            <Button type="button" loading={testing} onClick={testModel}>{testing ? "正在测试模型" : "测试模型连接"}</Button>
            <Button type="button" variant="danger" loading={clearingKey} onClick={() => save(undefined, true)}>{clearingKey ? "正在清除" : "清除 API Key"}</Button>
          </div>
        </section>

        <section className="panel-card form-panel rules-panel">
          <div className="panel-title-row">
            <div>
              <p className="eyebrow">Rules</p>
              <h2>默认规则</h2>
            </div>
            <span className="tag">生成前检查会重复执行</span>
          </div>
          <label className="form-field"><span>文风口径</span><textarea rows={4} value={form.tone} onChange={(event) => setForm({ ...form, tone: event.target.value })} /></label>
          <label className="form-field"><span>禁用词（一行一个）</span><textarea rows={5} value={form.forbiddenWords} onChange={(event) => setForm({ ...form, forbiddenWords: event.target.value })} /></label>
          <label className="form-field"><span>审核规则（一行一个）</span><textarea rows={5} value={form.riskRules} onChange={(event) => setForm({ ...form, riskRules: event.target.value })} /></label>
        </section>

        <section className="panel-card save-panel">
          <p className="eyebrow">Save</p>
          <h2>保存配置</h2>
          <p>保存后会写入本地配置文件。留空 API Key 会继续使用已保存的 Key。</p>
          <Button variant="primary" loading={saving} type="submit">{saving ? "正在保存配置" : "保存配置"}</Button>
        </section>
      </form>
    </div>
  );
}
