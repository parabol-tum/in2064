# Parabol Ask AI

从解压后的目录运行 **Start Ask AI.cmd**。Windows 需要 Node.js 24。双击启动后直接回车可看模拟回答。模式 2 在本机接 DeepSeek，模式 3 部署 Cloudflare。预览服务只监听 127.0.0.1:4788，关闭命令行窗口就停止。请勿将预览目录、preview.mjs 或整份 ZIP 放到网站上。预览包只包含首页、AI 抽屉和购买页，其他课程页请在完整项目里运行。

## 在自己电脑试用

**仅本地预览价** 为 €4.99 月卡和 €19.99 半年卡。红字 “Save 33% vs 6 monthly passes” 按 6 张月卡合计 €29.94 计算，节省 €9.95。正式目录和 Polar 沙盒商品配置仍为 €9.99 与 €29.99。不要按预览金额修改正式商品。

模式 1 无需密钥或付款。连续发送两次问题，第二次弹出选项。点 Copy invite link，把链接粘贴到另一个新窗口，在新窗口点 Confirm invitation 模拟新账号。回到原窗口会显示剩余 4 次，必要时点 Check reward。也可以直接选期限并点 Simulate payment，查看剩余次数和有效期。未发出的问题仍会保留。也可以在预览运行时打开 [独立购买页](http://127.0.0.1:4788/in2064/pass/)。模拟订单只存在于本地进程里。模式 2 从当前进程的 DEEPSEEK_API_KEY 或隐藏输入框读取 Key，关闭预览就清除进程内设置。只在提示框粘贴新建的专用 Key。不要把运营 Key 发到聊天、填进网页 Settings、放进 .env 的 PUBLIC_ 变量或提交到 Git。真实问题和上下文会发送给 DeepSeek 并消耗余额。模式 2 仅允许一次本地成功回答，真实邀请核验和收费均关闭。重启会重建本地测试数据库，正式站按账号持久化。预览不会接收真实付款。

## 学生如何使用

学生无需下载此包。开通托管后，每个已验证的 Google 登录账号仅可获得 1 次免费回答，不随日期、刷新或设备变化。邀请 1 位新用户后，分享者的体验总量变为 5 次。已用 1 次就只剩 4 次。每人只能领取一次奖励。付费方案暂按每天共 20 次成功回答试运行，含当天已用的免费次数。提问和照片使用相同额度。自带密钥的路线仍可用，费用由学生与提供商结算。两档只有时长不同，不自动续费。学生在原题页完成付款后，系统自动验证订单，恢复原来的输入内容。学生可以编辑问题再发送。切换设备后用同一 Google 账号登录即可重查权限，聊天草稿不会跨设备同步。

## 分享奖励如何生效

分享链接使用随机码。复制、转发、打开和完成系统分享都不发奖。新用户打开链接后，须在一小时内首次通过 Google 登录 Parabol 并点击 Confirm invitation，系统核验后给分享者增加 4 次。受邀者不必付款或调用模型。使用同一 Firebase 项目的课程共用账号，已登录过 I2DL 的老账号不能给别人发奖。奖励按账号判定，无法识别一人持有多个 Google 账号的情况。

只在核验邀请时通过 [Firebase accounts.lookup](https://cloud.google.com/identity-platform/docs/reference/rest/v1/accounts/lookup) 查账号创建与最近登录时间。创建时间必须不早于邀请页打开时间，两项时间相差不超过 5 秒，用来识别首次登录。时间来自 Firebase 和 Worker，客户端上报的日期无效。若项目的公开 Firebase Web Key 禁止服务端访问 Identity Toolkit，请在 Worker 配置 FIREBASE_WEB_API_KEY，使用同一项目允许该接口的密钥。线上部署前用新账号和已有账号分别测试一次，模拟环境没有连接 Firebase。若查询失败，后台拒绝发奖，用户仍可在邀请有效期内重试。

## 谁收款，如何提现

先阅读 [Polar 审核政策](https://polar.sh/legal/acceptable-use-policy)。考试工具和 AI 内容生成工具属于额外审查类别。提交审核时如实说明独立学习用途、非学校官方服务、题目来源和授权、用量规则和客服渠道。若持德国学习居留，先核实附页授权，必要时取得主管外管局同意，参见[德国联邦政府门户](https://www.make-it-in-germany.com/en/study-vocational-training/studying-in-germany/work)。在现有站点加入商业服务前，核对 [GitHub Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)。将商业服务部署到适用的主机时，同步更新站点根地址、Worker 的 SITE_ORIGIN 和 Firebase 授权域名。

商户在 [Finance → Account](https://polar.sh/docs/features/finance/accounts) 建立提现账户，按 Stripe Connect 要求完成身份和银行验证。学生用银行卡或符合条件的[钱包](https://polar.sh/docs/features/checkout/payment-methods)支付。原有 PayPal 赞助链接与此订单独立。你在 Finance → Income 核对税费和净额，资金可用并达到提现条件后，在 [Finance → Payouts → Withdraw](https://polar.sh/docs/features/finance/payouts) 手动提现。学生开通权限无需等待这一步。

## 开启线上托管

模式 3 会要求输入 DEPLOY 后才操作云端。它安装必要的 Wrangler 工具，登录 Cloudflare，为当前账号创建或复用 parabol-tutor D1，执行幂等建表语句，部署名为 parabol-in2064-tutor 的 Worker。若该名称已占用，先确认属于本项目。按 Wrangler 隐藏提示写入 DEEPSEEK_API_KEY，凭据通过 Cloudflare Secrets 管理。脚本不会自动推送 Git、创建付费商品或更改 GitHub 变量。部署时若安全配置或数据库缺失，接口会拒绝调用。

在 parabol-tum/in2064 的 GitHub Actions 仓库变量中配置 PUBLIC_TUTOR_API 为实际 HTTPS Worker 根地址，不带 /ask。带本次前端修改的 Pages 构建部署后生效。没有这个变量时，线上只保留自带 Key 和本地 Ollama。已保存个人 API Key 的用户默认仍走个人线路，在 Settings 里切换为 Parabol。不要在运营密钥和学生个人密钥之间自动切换。Google 登录使用 i2dl-c79f8 项目，确认站点域名已获授权。不同课程使用同一个 github.io 源，站点内其他脚本也需要信任。

首次上线先用自己的 Google 账号发一句短问题，再次发送时应只弹出选项。换浏览器登录同一账号也应保持一致。付费用户的每日额度和全站请求计数按发起请求时的柏林日期计算，免费体验次数不重置。失败或空回答保留个人机会，但可能占用全站请求预算。托管模式收到完整回答后再一次性显示。不要发送无权交给 AI 的试题、含个人敏感信息的照片或未授权材料。正式收款前确认经营许可、处理者和跨境数据条件、价格、退款和隐私披露。

## 防止额度被盗用

只接受经过签名验证且邮箱已验证的 Firebase Google 登录。POST /ask、/access、/checkout、/invite 要求身份验证。/invite/visit 是唯一的未登录接口，只能为有效邀请建立一小时的访问凭据，受 IP 限速约束，不调用模型。未授权的通用聊天代理和旧 webhook 不再提供。客户端不能指定上游主机、密钥、模型、输出上限、工具调用或外部图片地址。服务端固定 DeepSeek Flash 非思考模式，正文总长度最多 48000 字符、单张内嵌图片、请求最多 2500000 字节、回答最多 2048 tokens。D1 同账号同时只允许一次模型调用，临时锁 120 秒。错误处理释放占用。数据库保存账号摘要、日期、访问码、用量计数、请求锁和去重所需的邀请关系。临时邀请记录一小时后失效，在后续有效邀请访问时清理。新表 tutor_accounts 从早期 tutor_usage 导入数据，有历史成功记录的账号按已用 1 次处理，重复部署不会重置。若早期测试库已有 tutor_usage 表，用 PRAGMA table_info(tutor_usage) 检查。仅当缺少 answers 列时，先执行 ALTER TABLE tutor_usage ADD COLUMN answers INTEGER NOT NULL DEFAULT 0 并按已有 used_day 回填当日计数。新库已包含该列。

默认 Cloudflare 限速按账号每分钟 12 次、来源 IP 每分钟 90 次，包含查状态和结账。边缘限速属于辅助保护。试运行时 D1 另设全站每天最多 100 次上游请求。全站累计用到第 60 次即停止接受免费请求，无论是否已启用支付。设置 FREE_CALL_CUTOFF 为 0 时，只有持有效通行证的人可以使用托管 AI。这只能保护小规模测试，无法保障每位付费用户都能用足 20 次。上线前应按已售人数和成本调整 DAILY_CALLS 和 FREE_CALL_CUTOFF。PASS_DAILY_ANSWERS 决定登录后的个人额度，如有变动请同步修改购买页未登录时的预览文案。它是次数上限，无法精确限定欧元费用。通过修改 wrangler.toml 的 DAILY_CALLS 并重新部署调整，设成 0 拒绝服务。若出现异常，首先撤销 DeepSeek 专用 Key。上线前用小额独立余额测试，销售前按用户规模调整全站上限并明确服务限制。合法账户转发、盗号和批量注册仍有风险。不能靠 CORS 隐藏公开接口。

## 可选配置 Polar 收费

在独立的 Polar Sandbox 里配置两个一次性固定欧元含税产品，禁止自动续费，不允许优惠码，金额分别为 999 和 2999 欧分。将以下设置加入 wrangler.toml 的 [vars] 并重新部署，POLAR_TOKEN 只通过 Wrangler Secret 输入。Polar 的组织令牌需具备 checkouts:write 和 orders:read 权限。配置 POLAR_ENV 后，模式 3 会要求在隐藏提示中输入对应令牌。手动更新可在 workers/parabol-ai-proxy 目录运行下方 secret put 命令。未配置时保留免费额度，弹窗显示暂未销售。

```toml
POLAR_ENV = "sandbox"
POLAR_MONTH_ID = "实际月卡产品 ID"
POLAR_SEMESTER_ID = "实际半年卡产品 ID"
```

```powershell
.\node_modules\.bin\wrangler.cmd secret put POLAR_TOKEN --config .local-deploy.toml
```

在弹窗或独立购买页选择期限，打开 Polar 内嵌收银台。收到付款完成提示后，网站自动查询当前账号的权限并短时重试。若提示订单仍在确认，勿重复付款，重新打开 AI 抽屉即可再次核验。服务器用账户摘要查询 Polar 的当前订单，验证所属账号、商品、币种、金额和退款状态。访问期从订单创建时间算起，按 UTC 日历月计算，月底夹到目标月最后一天。多笔订单不叠加，取最晚有效期。若有退款则该单停止授权。订单查询失败不会自行授权。先验证 2 档付款、错号、退款及过期，再按需切换 production 和对应产品及令牌。不要以真实付款替代沙盒测试。

## 开发验证

Node 24 下进入 workers/parabol-ai-proxy 后运行 npm ci、npm test、npm run check 和 npx wrangler deploy --dry-run。测试用内存 SQLite 和模拟上游，绝不向 DeepSeek 或 Polar 发出真实交易请求。开发版如需重建预览，在仓库根目录以 GITHUB_PAGES=true 和 PUBLIC_TUTOR_API=https://worker.invalid 执行 npm run build -- --outDir .tutor-preview。不要将该模拟地址部署到线上。完整项目构建预览后，在 Worker 目录运行 npm run test:ui 可用 Edge 验证模拟支付和课程交互。BROWSER_PATH 可指定其他 Chromium 路径。测试通过模拟服务验证请求与状态，无法评价实际模型输出或代替 Polar 沙盒。

API 参考 [DeepSeek](https://api-docs.deepseek.com/)、[Firebase 验证](https://firebase.google.com/docs/auth/admin/verify-id-tokens)、[Cloudflare Secrets](https://developers.cloudflare.com/workers/configuration/secrets/)、[Polar Checkout](https://polar.sh/docs/api-reference/checkouts/create-session) 和 [Polar Orders](https://polar.sh/docs/api-reference/orders/list)。