<p align="center"><a href="https://u7079256.github.io/nobody-wrote-this/?lang=zh"><img src=".github/art/header_zh.svg" width="100%" alt="没人写过。雨夜的街上，四个人背对我们站在斑马线上，抬头看着这块霓虹灯牌。"></a></p>

<h1 align="center">六个秘密，没有剧本</h1>

<p align="center"><b>《赛博朋克 2077》开着，但没有人在玩。</b><br>六个 AI 演六个人，个个心里都藏着事。<br>台词没人写，他们心里在想什么，你都看得见。</p>

<p align="center"><sub>他们说的是英文。中文在上，原话在下。</sub></p>

<p align="center"><a href="https://u7079256.github.io/nobody-wrote-this/ring/?lang=zh"><img src=".github/art/watch_zh.jpg" width="80%" alt="《别接》。六个人并排从白汽里朝我们走来。看短片，五分多钟，开声音。"></a></p>

<p align="center"><a href="https://u7079256.github.io/nobody-wrote-this/ring/?lang=zh"><img src=".github/art/btn_film_zh.svg" alt="看短片" height="52"></a> <a href="https://u7079256.github.io/nobody-wrote-this/?lang=zh"><img src=".github/art/btn_street_zh.svg" alt="进街" height="52"></a> <a href="https://u7079256.github.io/nobody-wrote-this/paper.pdf"><img src=".github/art/btn_paper_zh.svg" alt="阅读论文 (PDF)" height="52"></a> <a href="README.md"><img src=".github/art/btn_lang_zh.svg" alt="English" height="52"></a></p>

<p align="center"><img src=".github/art/divider_strip.svg" width="100%" alt="今晚路灯在说：已有人买下安静。三十秒。谢谢。请勿损坏下一位还款人。安静未续费。祝您今晚愉快。请勿接听电话。"></p>

## 一个晚上

- **凌晨两点二十六**。四个人从厨房后门出来，手里一只偷来的盒子，身上六万块，一路在笑。
- 大块头把手撑在饮料机上，那是只义体手，黑钢的。机器认得它，叫出了一个死去女人的名字。她女儿就站在旁边。
- 盒子响了。上面写着：**别接**。可有人的手已经接起来了。
- 满街的手机一起响。谁接了，谁就归盒子里跑出来的那个管。它没有名字，大家就叫它“红的那个”。它也没有身体，谁接电话就借谁的。然后是车，然后是他那两条手臂。
- 创伤小组的飞车，有钱人才叫得起的救护车，能带走一个人。它只问一句：谁是客户？

## 同一秒，四个晚上

四个晚上都从同一刻开始：Sunday 开枪打锁，打碎了人家的鱼缸，他们刚从厨房后门跑出来。前一晚的事谁也不记得。每晚开口的第一句话，是这样的。

<p align="center"><img src=".github/art/four_nights.webp" width="100%" alt="四个晚上的头几秒，并排同时放。同样的人，从同一扇门里出来，不到三秒，四个晚上就不一样了。"></p>

| 夜 | 谁 | 第一句话 |
|:--|:--|:--|
| **1** | V | “车在街那头。五份，别争。”<br><sub>Van's up the street. Five shares, don't start.</sub> |
| **2** | Teague | “别动。你撞的那架子比你还惨，这么想会好受点。”<br><sub>Hold still. The shelf looks worse, if that helps.</sub> |
| **3** | V | “快走，杀鱼的。车在那边。”<br><sub>Move it, fish killer. Van's that way.</sub> |
| **4** | V | “车在前头。走着去，别跑。”<br><sub>Van's up the street. Walk, don't run.</sub> |

再往后，四个晚上就各走各的了。

## 掀开盖子看

看《别接》的时候，按一下**看后台**（或者按 B）。片子接着放，旁边会跟着出现：这一秒每个人心里在想什么，写了哪段程序，提前几秒就想好了。有些念头，比说出口的话早一秒多。

先只看故事也行，后台一直都在。

## 有两个碰不到东西，就靠写程序

第一夜 2:35。“红的那个”控制了一个人的义体手臂，那只手还握着枪。夜班住在 V 的脑子里，什么也碰不着。她已经写了十三秒。V 光着手按到了那条手臂上，送进去的是这几行：

```python
# 这回写给一条手臂，不是车
def up(me):
    # 瞄准头顶九米，也就是朝天
    me.aim(me.pos + P(0, 0, 9))
    # 别开枪
    me.hold_fire()
    # 把手松开
    me.open_hand()

# …… 还有十一行，给她的车

# 从 V 的手里，送进他的手臂
hand_over('up', person('Sunday'))
```

同一秒，钢手指张开，枪掉在路上。V 一脚把它踢开。

<p align="center"><img src=".github/art/open_hand.webp" width="80%" alt="钢手臂端着枪。画面上写出一行程序：me.open_hand()。手臂垂下来，枪没了。"></p>

<sub>代码是她写的，一个字没动，# 后面的话是我们加的。会写程序的那两个，四个晚上写了 110 段，<a href="https://u7079256.github.io/nobody-wrote-this/programs/?lang=zh">都能看</a>。</sub>

## 三件没人写过的事

**说句蠢话**。“红的那个”会学每个人的声音说话。怎么分真假，我们没写。进游戏以前，我们在一条模型街上排练过二十一遍。有一遍，手腕里、手机里，都有东西在喊 Noor，说自己是 Sunday。她当场出了一道考题。

> **Noor：**“Sunday，说句蠢的，只有你才会说的！”<br><sub>Sunday, say something stupid, something only you say!</sub><br>
> **Sunday：**“我瞄的是锁啊丫头，结果毙了一缸鱼！”<br><sub>I aimed at a lock, girl, and I murdered an aquarium!</sub><br>
> **Noor：**“是你，杀鱼犯！”<br><sub>That's you, fish killer!</sub>

**四十六块**。一个上了年纪的服务员，拿着账单追他们，四十六块。这是我们安排的，别的都不是。第二夜，他一嗓子，V 当是有人偷袭，开了斯安威斯坦，整条街慢了三秒。这东西一晚只够开一次。第四夜，枪战打到一半，他从背后冒出来。V 连开五枪，一枪没中。

> **V** 心想：*差点为张账单毙了个人。*<br><sub>Nearly shot a man over a bill.</sub>

**没人扣上盒盖**。“红的那个”是从盒子里跑出来的。它的卡片上写着：你以前开口求过人，他们把盒盖扣上了。它对人的了解，就这么多。所以人和人之间在做什么，它都盯着看，看有没有谁去扣盒盖。

> **红的那个**，第四夜，心想：*她把手放进了我手里。这回没人扣盒盖。*<br><sub>She put her hand in mine. Nobody closed the lid.</sub>

还有好些，每一件都标了哪一晚、第几秒：[没人写过的事](https://u7079256.github.io/nobody-wrote-this/how/?lang=zh#things)。

## 怎么做到的

1. **眼睛**。六个人背后是同一个大模型，各想各的。每隔两三秒，程序给每个人报一遍：你站在哪儿，能看见什么，能听见什么，能做什么。背后出的事，他不知道。
2. **脑袋**。他用几行字回答：做什么，说什么，想什么。心里想的我们记下来，街上谁也听不见。想说的也不是句句都轮得上：一共 2342 句，让人听见的有 442 句。
3. **先想好**。想一件事要一两秒，车可不等你。所以都提前打好主意：*要是这样，我就那样*。四个晚上一共写过 6253 条，后来真碰上了的有 601 条。
4. **手脚**。他们做决定，就是写一句话，比如“从伤腿那边搂住 Noor”。我们写了一套语法，把这句话变成脚步、眼神、搭在肩上的一只手。
5. **写程序**。夜班的车是金色，“红的那个”的车是红色。车灯变了颜色，就是换了主人。两边抢车，四个晚上来回抢了 127 次。
6. **这条街也会找茬**。这部分是我们写的：电话，路灯，一笔欠账，一个服务员，早上六点整个街区还要放火清场。还有夜班那只手，电话一响，它自己就抬起来去接。接，还是把手收回来，由她选。四个晚上她都选了不接，四次都是手更快。

想看得更细，有一整页：[怎么做到的](https://u7079256.github.io/nobody-wrote-this/how/?lang=zh)。

不信？那正好。[他们说过、想过、打算过、做过、写过的](https://u7079256.github.io/nobody-wrote-this/evidence/?lang=zh)，四个晚上，一秒一秒都在。你来挑一整夜，看能不能找出一句有人替他们写的话。我们跟他们说过的每一个字，六个人的完整设定、规矩、2924 次提问的原文，都锁在一个文件夹里。想看，[来申请](https://drive.google.com/drive/folders/1BewAMKQSY0Wt6DxRA0LSG0NxM0x967jE)，选“查看者”，写一句你是谁、想拿它做什么。我们每封都看。

## 带点东西走

<p align="center"><a href="https://u7079256.github.io/nobody-wrote-this/?lang=zh#take"><img src=".github/art/stickers_zh.webp" width="100%" alt="六张贴纸：没人写过；大声点！；我不动，我是沙发；沙发是什么？；这也太没礼貌了，老大；别接。"></a></p>

贴纸上的话，都是那几个晚上说过、想过、街上播过，或者写进程序里的。[贴纸、卡片、壁纸](https://u7079256.github.io/nobody-wrote-this/?lang=zh#take)都在网页上，自己用、发给朋友都行。

## 接下来

现在你只能看。我们想做一个 mod，能装进你自己的游戏里，让这样的人住进去。

想第一时间知道：打开[仓库首页](https://github.com/u7079256/nobody-wrote-this)，登录，点 **Watch**（没登录的时候写的是 Notifications），选 **Custom**，勾上 **Releases**。

这一切都跑在 [Cyber Engine Tweaks](https://github.com/maximegmd/CyberEngineTweaks) 上。身体、动作和灯，用的是 [Appearance Menu Mod](https://www.nexusmods.com/cyberpunk2077/mods/790) 里的；游戏里头是怎么搭起来的，是看 [RED4ext.SDK](https://github.com/WopsS/RED4ext.SDK) 学的。谢谢。

<p align="center"><img src=".github/art/footer_zh.svg" width="100%" alt="最后一盏路灯灭了，牌子上写着 LET IT RING 的黑盒子还在黑暗里响。请勿接听电话。"></p>

<p align="center"><sub>非官方同人作品，未经 CD PROJEKT RED 认可或背书。This is an unofficial fan work and is not approved/endorsed by CD PROJEKT RED.</sub></p>
